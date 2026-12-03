package com.shoestore_backend.order.service;

import com.shoestore_backend.address.document.Address;
import com.shoestore_backend.address.repository.AddressRepository;
import com.shoestore_backend.cart.document.Cart;
import com.shoestore_backend.cart.document.CartItem;
import com.shoestore_backend.cart.repository.CartRepository;
import com.shoestore_backend.common.exception.BadRequestException;
import com.shoestore_backend.common.exception.ResourceNotFoundException;
import com.shoestore_backend.coupon.dto.DiscountResult;
import com.shoestore_backend.coupon.service.CouponService;
import com.shoestore_backend.order.document.Order;
import com.shoestore_backend.order.document.OrderItem;
import com.shoestore_backend.order.document.OrderStatus;
import com.shoestore_backend.order.document.PaymentMethod;
import com.shoestore_backend.order.document.PaymentStatus;
import com.shoestore_backend.order.document.ShippingAddress;
import com.shoestore_backend.order.dto.CheckoutPreview;
import com.shoestore_backend.order.dto.CheckoutRequest;
import com.shoestore_backend.order.dto.OrderResponse;
import com.shoestore_backend.order.repository.OrderRepository;
import com.shoestore_backend.payment.RazorpayClient;
import com.shoestore_backend.product.document.Product;
import com.shoestore_backend.product.document.ProductImage;
import com.shoestore_backend.product.document.ProductStatus;
import com.shoestore_backend.product.document.ProductVariant;
import com.shoestore_backend.product.document.VariantStatus;
import com.shoestore_backend.product.repository.ProductRepository;
import com.shoestore_backend.user.service.CurrentUserService;
import java.time.Instant;
import java.time.LocalDate;
import java.time.ZoneId;
import java.util.ArrayList;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.Set;
import java.util.concurrent.ThreadLocalRandom;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.mongodb.core.MongoTemplate;
import org.springframework.data.mongodb.core.query.Criteria;
import org.springframework.data.mongodb.core.query.Query;
import org.springframework.data.mongodb.core.query.Update;
import org.springframework.stereotype.Service;

@Slf4j
@Service
@RequiredArgsConstructor
public class OrderService {

    private static final double FREE_DELIVERY_ABOVE = 999;
    private static final double DELIVERY_CHARGE = 49;
    private static final Set<OrderStatus> USER_CANCELLABLE = Set.of(OrderStatus.PLACED, OrderStatus.PACKED);
    private static final Map<OrderStatus, Set<OrderStatus>> TRANSITIONS = Map.of(
            OrderStatus.PLACED, Set.of(OrderStatus.PACKED, OrderStatus.CANCELLED),
            OrderStatus.PACKED, Set.of(OrderStatus.SHIPPED, OrderStatus.CANCELLED),
            OrderStatus.SHIPPED, Set.of(OrderStatus.DELIVERED),
            OrderStatus.DELIVERED, Set.of(),
            OrderStatus.CANCELLED, Set.of());

    private final OrderRepository orderRepository;
    private final CartRepository cartRepository;
    private final ProductRepository productRepository;
    private final AddressRepository addressRepository;
    private final CouponService couponService;
    private final CurrentUserService currentUser;
    private final MongoTemplate mongoTemplate;
    private final RazorpayClient razorpay;

    // ================= Checkout preview =================

    public CheckoutPreview preview(String email, String couponCode) {
        String userId = currentUser.id(email);
        List<CheckoutPreview.Line> lines = cartRepository.findByUserId(userId)
                .map(this::buildLines).orElse(List.of());
        double subtotal = subtotal(lines);

        double discount = 0;
        String applied = null;
        String message = null;
        if (hasText(couponCode) && subtotal > 0) {
            try {
                DiscountResult d = couponService.calculateDiscount(couponCode, userId, subtotal, isFirstOrder(userId));
                discount = d.discount();
                applied = d.code();
            } catch (BadRequestException e) {
                message = e.getMessage();
            }
        }
        double delivery = delivery(subtotal);
        boolean unavailable = lines.stream().anyMatch(l -> !l.available());
        return new CheckoutPreview(lines, subtotal, discount, delivery, round(subtotal - discount + delivery),
                applied, message, unavailable, FREE_DELIVERY_ABOVE);
    }

    // ================= Place order (COD / ONLINE) =================

    public OrderResponse place(String email, CheckoutRequest req) {
        String userId = currentUser.id(email);
        if (!hasText(req.addressId())) {
            throw new BadRequestException("Select a delivery address", "ADDRESS_REQUIRED");
        }
        Address addr = addressRepository.findByIdAndUserId(req.addressId(), userId)
                .orElseThrow(() -> new ResourceNotFoundException("Address not found", "ADDRESS_NOT_FOUND"));

        Cart cart = cartRepository.findByUserId(userId).orElse(null);
        if (cart == null || cart.getItems().isEmpty()) {
            throw new BadRequestException("Your cart is empty", "CART_EMPTY");
        }
        List<CheckoutPreview.Line> lines = buildLines(cart);
        if (lines.isEmpty()) {
            throw new BadRequestException("Your cart is empty", "CART_EMPTY");
        }
        for (CheckoutPreview.Line l : lines) {
            if (!l.available()) {
                throw new BadRequestException(l.name() + ": " + l.problem(), "ITEM_UNAVAILABLE");
            }
        }

        double subtotal = subtotal(lines);
        double discount = 0;
        String couponCode = null;
        if (hasText(req.couponCode())) {
            DiscountResult d = couponService.calculateDiscount(req.couponCode(), userId, subtotal, isFirstOrder(userId));
            discount = d.discount();
            couponCode = d.code();
        }
        double delivery = delivery(subtotal);
        PaymentMethod method = req.paymentMethod() == null ? PaymentMethod.COD : req.paymentMethod();

        // 1) stock atomically kam karo (fail ho to jo ho chuka wo wapas)
        List<CheckoutPreview.Line> deducted = new ArrayList<>();
        try {
            for (CheckoutPreview.Line l : lines) {
                if (!deductStock(l)) {
                    throw new BadRequestException(l.name() + ": not enough stock", "INSUFFICIENT_STOCK");
                }
                deducted.add(l);
            }
        } catch (RuntimeException e) {
            deducted.forEach(l -> restoreStock(l.productId(), l.sku(), l.quantity()));
            throw e;
        }

        // 2) order save + coupon redeem
        Order saved = null;
        try {
            saved = orderRepository.save(Order.builder()
                    .orderNumber(newOrderNumber())
                    .userId(userId)
                    .userEmail(email)
                    .items(lines.stream().map(this::toItem).toList())
                    .shippingAddress(ShippingAddress.builder()
                            .fullName(addr.getFullName()).phone(addr.getPhone())
                            .line1(addr.getLine1()).line2(addr.getLine2())
                            .city(addr.getCity()).state(addr.getState()).pincode(addr.getPincode()).build())
                    .subtotal(subtotal)
                    .discount(discount)
                    .couponCode(couponCode)
                    .deliveryCharge(delivery)
                    .total(round(subtotal - discount + delivery))
                    .status(OrderStatus.PLACED)
                    .paymentMethod(method)
                    .paymentStatus(PaymentStatus.PENDING)
                    .build());
            if (couponCode != null) {
                couponService.redeem(couponCode, userId, saved.getId(), discount);
            }
        } catch (RuntimeException e) {
            deducted.forEach(l -> restoreStock(l.productId(), l.sku(), l.quantity()));
            if (saved != null && saved.getId() != null) {
                orderRepository.deleteById(saved.getId());
            }
            throw e;
        }

        // 3) cart khali
        cart.getItems().clear();
        cartRepository.save(cart);
        return OrderResponse.from(saved);
    }

    // ================= User orders =================

    public Page<OrderResponse> myOrders(String email, Pageable pageable) {
        return orderRepository.findByUserId(currentUser.id(email), pageable).map(OrderResponse::from);
    }

    public OrderResponse myOrder(String email, String id) {
        return OrderResponse.from(findForUser(email, id));
    }

    public OrderResponse cancelMine(String email, String id) {
        Order o = findForUser(email, id);
        if (!USER_CANCELLABLE.contains(o.getStatus())) {
            throw new BadRequestException("This order can no longer be cancelled", "ORDER_NOT_CANCELLABLE");
        }
        return OrderResponse.from(cancel(o));
    }

    // ================= Admin =================

    public Page<OrderResponse> adminList(OrderStatus status, Pageable pageable) {
        Page<Order> page = status == null ? orderRepository.findAll(pageable)
                : orderRepository.findByStatus(status, pageable);
        return page.map(OrderResponse::from);
    }

    public OrderResponse adminGet(String id) {
        return OrderResponse.from(findAny(id));
    }

    public OrderResponse adminUpdateStatus(String id, OrderStatus next) {
        Order o = findAny(id);
        if (!TRANSITIONS.get(o.getStatus()).contains(next)) {
            throw new BadRequestException("Cannot change status from " + o.getStatus() + " to " + next,
                    "INVALID_STATUS_CHANGE");
        }
        if (o.getPaymentMethod() == PaymentMethod.ONLINE && o.getPaymentStatus() != PaymentStatus.PAID
                && next != OrderStatus.CANCELLED) {
            throw new BadRequestException("Online payment is not completed", "PAYMENT_PENDING");
        }
        if (next == OrderStatus.CANCELLED) {
            return OrderResponse.from(cancel(o));
        }
        o.setStatus(next);
        if (next == OrderStatus.DELIVERED && o.getPaymentMethod() == PaymentMethod.COD) {
            o.setPaymentStatus(PaymentStatus.PAID);   // COD ka paisa delivery par milta hai
        }
        return OrderResponse.from(orderRepository.save(o));
    }

    // ================= Unpaid online orders auto-cancel =================

    public void expireUnpaidOnlineOrders() {
        Instant cutoff = Instant.now().minusSeconds(30 * 60);
        orderRepository.findByPaymentMethodAndPaymentStatusInAndStatusAndCreatedAtBefore(
                PaymentMethod.ONLINE, List.of(PaymentStatus.PENDING, PaymentStatus.FAILED),
                OrderStatus.PLACED, cutoff).forEach(o -> {
            try {
                cancel(o);
            } catch (RuntimeException e) {
                log.error("Could not expire order {}", o.getOrderNumber(), e);
            }
        });
    }

    // ================= helpers =================

    private Order cancel(Order o) {
        if (o.getPaymentMethod() == PaymentMethod.ONLINE && o.getPaymentStatus() == PaymentStatus.PAID
                && o.getRazorpayPaymentId() != null) {
            razorpay.refund(o.getRazorpayPaymentId(), Math.round(o.getTotal() * 100));   // fail ho to cancel nahi hoga
            o.setPaymentStatus(PaymentStatus.REFUNDED);
        }
        o.getItems().forEach(i -> restoreStock(i.getProductId(), i.getSku(), i.getQuantity()));
        if (o.getCouponCode() != null) {
            couponService.release(o.getId());
        }
        o.setStatus(OrderStatus.CANCELLED);
        return orderRepository.save(o);
    }

    private boolean deductStock(CheckoutPreview.Line l) {
        Query q = new Query(Criteria.where("_id").is(l.productId())
                .and("variants").elemMatch(Criteria.where("sku").is(l.sku())
                        .and("status").is(VariantStatus.ACTIVE)
                        .and("stock").gte(l.quantity())));
        var res = mongoTemplate.updateFirst(q, new Update().inc("variants.$.stock", -l.quantity()), Product.class);
        return res.getModifiedCount() == 1;
    }

    private void restoreStock(String productId, String sku, int qty) {
        try {
            Query q = new Query(Criteria.where("_id").is(productId).and("variants.sku").is(sku));
            mongoTemplate.updateFirst(q, new Update().inc("variants.$.stock", qty), Product.class);
        } catch (RuntimeException e) {
            log.error("Could not restore stock for product {} sku {} qty {}", productId, sku, qty, e);
        }
    }

    /** Price aur stock hamesha live product se. */
    private List<CheckoutPreview.Line> buildLines(Cart cart) {
        List<String> ids = cart.getItems().stream().map(CartItem::getProductId).distinct().toList();
        Map<String, Product> products = new HashMap<>();
        productRepository.findAllById(ids).forEach(p -> products.put(p.getId(), p));

        List<CheckoutPreview.Line> out = new ArrayList<>();
        for (CartItem ci : cart.getItems()) {
            Product p = products.get(ci.getProductId());
            ProductVariant v = p == null ? null : p.getVariants().stream()
                    .filter(x -> x.getId().equals(ci.getVariantId())).findFirst().orElse(null);
            if (p == null || v == null) {
                continue;
            }
            String problem = null;
            if (p.isDeleted() || p.getStatus() != ProductStatus.ACTIVE || v.getStatus() != VariantStatus.ACTIVE) {
                problem = "No longer available";
            } else if (v.getStock() < ci.getQuantity()) {
                problem = v.getStock() == 0 ? "Out of stock" : "Only " + v.getStock() + " left";
            }
            double unit = p.getDiscountPrice() != null ? p.getDiscountPrice() : p.getPrice();
            String img = p.getImages().stream().filter(ProductImage::isPrimary).map(ProductImage::getUrl)
                    .findFirst().orElse(p.getImages().isEmpty() ? null : p.getImages().get(0).getUrl());
            out.add(new CheckoutPreview.Line(p.getId(), v.getId(), v.getSku(), p.getName(), p.getSlug(), img,
                    v.getColor(), v.getSize(), unit, ci.getQuantity(), v.getStock(), problem == null, problem,
                    round(unit * ci.getQuantity())));
        }
        return out;
    }

    private OrderItem toItem(CheckoutPreview.Line l) {
        return OrderItem.builder().productId(l.productId()).variantId(l.variantId()).sku(l.sku())
                .name(l.name()).slug(l.slug()).imageUrl(l.imageUrl()).color(l.color()).size(l.size())
                .unitPrice(l.unitPrice()).quantity(l.quantity()).lineTotal(l.lineTotal()).build();
    }

    private double subtotal(List<CheckoutPreview.Line> lines) {
        return round(lines.stream().filter(CheckoutPreview.Line::available)
                .mapToDouble(CheckoutPreview.Line::lineTotal).sum());
    }

    private double delivery(double subtotal) {
        return subtotal <= 0 || subtotal >= FREE_DELIVERY_ABOVE ? 0 : DELIVERY_CHARGE;
    }

    private boolean isFirstOrder(String userId) {
        return !orderRepository.existsByUserIdAndStatusNot(userId, OrderStatus.CANCELLED);
    }

    private String newOrderNumber() {
        LocalDate d = LocalDate.now(ZoneId.of("Asia/Kolkata"));
        return "SS" + d.toString().replace("-", "") + ThreadLocalRandom.current().nextInt(100000, 999999);
    }

    private Order findForUser(String email, String id) {
        return orderRepository.findByIdAndUserId(id, currentUser.id(email))
                .orElseThrow(() -> new ResourceNotFoundException("Order not found", "ORDER_NOT_FOUND"));
    }

    private Order findAny(String id) {
        return orderRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Order not found", "ORDER_NOT_FOUND"));
    }

    private boolean hasText(String s) {
        return s != null && !s.isBlank();
    }

    private double round(double v) {
        return Math.round(v * 100.0) / 100.0;
    }
}