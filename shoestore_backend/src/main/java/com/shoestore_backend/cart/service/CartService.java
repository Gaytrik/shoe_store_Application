package com.shoestore_backend.cart.service;

import com.shoestore_backend.cart.document.Cart;
import com.shoestore_backend.cart.document.CartItem;
import com.shoestore_backend.cart.dto.CartAddRequest;
import com.shoestore_backend.cart.dto.CartResponse;
import com.shoestore_backend.cart.repository.CartRepository;
import com.shoestore_backend.common.exception.BadRequestException;
import com.shoestore_backend.common.exception.ResourceNotFoundException;
import com.shoestore_backend.product.document.Product;
import com.shoestore_backend.product.document.ProductImage;
import com.shoestore_backend.product.document.ProductStatus;
import com.shoestore_backend.product.document.ProductVariant;
import com.shoestore_backend.product.document.VariantStatus;
import com.shoestore_backend.product.repository.ProductRepository;
import com.shoestore_backend.user.service.CurrentUserService;
import java.util.ArrayList;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

@Service
@RequiredArgsConstructor
public class CartService {

    private static final int MAX_QTY = 10;

    private final CartRepository cartRepository;
    private final ProductRepository productRepository;
    private final CurrentUserService currentUser;

    public CartResponse get(String email) {
        return build(getOrCreate(currentUser.id(email)));
    }

    public CartResponse add(String email, CartAddRequest req) {
        Product p = productRepository.findByIdAndDeletedFalse(req.productId())
                .filter(x -> x.getStatus() == ProductStatus.ACTIVE)
                .orElseThrow(() -> new ResourceNotFoundException("Product not found", "PRODUCT_NOT_FOUND"));
        ProductVariant v = p.getVariants().stream()
                .filter(x -> x.getId().equals(req.variantId()) && x.getStatus() == VariantStatus.ACTIVE)
                .findFirst()
                .orElseThrow(() -> new ResourceNotFoundException("Variant not found", "VARIANT_NOT_FOUND"));

        Cart cart = getOrCreate(currentUser.id(email));
        CartItem item = find(cart, req.variantId());
        int newQty = (item == null ? 0 : item.getQuantity()) + req.quantity();
        checkStock(v, Math.min(newQty, MAX_QTY));

        if (item == null) {
            cart.getItems().add(new CartItem(p.getId(), v.getId(), Math.min(newQty, MAX_QTY)));
        } else {
            item.setQuantity(Math.min(newQty, MAX_QTY));
        }
        return build(cartRepository.save(cart));
    }

    public CartResponse update(String email, String variantId, int quantity) {
        Cart cart = getOrCreate(currentUser.id(email));
        CartItem item = find(cart, variantId);
        if (item == null) {
            throw new ResourceNotFoundException("Item not in cart", "CART_ITEM_NOT_FOUND");
        }
        Product p = productRepository.findByIdAndDeletedFalse(item.getProductId())
                .orElseThrow(() -> new ResourceNotFoundException("Product not found", "PRODUCT_NOT_FOUND"));
        ProductVariant v = p.getVariants().stream().filter(x -> x.getId().equals(variantId)).findFirst()
                .orElseThrow(() -> new ResourceNotFoundException("Variant not found", "VARIANT_NOT_FOUND"));
        checkStock(v, quantity);
        item.setQuantity(quantity);
        return build(cartRepository.save(cart));
    }

    public CartResponse remove(String email, String variantId) {
        Cart cart = getOrCreate(currentUser.id(email));
        cart.getItems().removeIf(i -> i.getVariantId().equals(variantId));
        return build(cartRepository.save(cart));
    }

    public CartResponse clear(String email) {
        Cart cart = getOrCreate(currentUser.id(email));
        cart.getItems().clear();
        return build(cartRepository.save(cart));
    }

    // ---------- helpers ----------

    private void checkStock(ProductVariant v, int qty) {
        if (v.getStock() < qty) {
            throw new BadRequestException(
                    v.getStock() == 0 ? "Out of stock" : "Only " + v.getStock() + " left in stock",
                    "INSUFFICIENT_STOCK");
        }
    }

    private CartItem find(Cart cart, String variantId) {
        return cart.getItems().stream().filter(i -> i.getVariantId().equals(variantId)).findFirst().orElse(null);
    }

    private Cart getOrCreate(String userId) {
        return cartRepository.findByUserId(userId).orElseGet(() -> cartRepository.save(new Cart(userId)));
    }

    /** Price aur stock hamesha live product se aate hain, cart me purana price store nahi hota. */
    private CartResponse build(Cart cart) {
        List<String> ids = cart.getItems().stream().map(CartItem::getProductId).distinct().toList();
        Map<String, Product> products = new HashMap<>();
        productRepository.findAllById(ids).forEach(p -> products.put(p.getId(), p));

        List<CartResponse.Item> out = new ArrayList<>();
        int count = 0;
        double subtotal = 0;
        for (CartItem ci : cart.getItems()) {
            Product p = products.get(ci.getProductId());
            ProductVariant v = p == null ? null : p.getVariants().stream()
                    .filter(x -> x.getId().equals(ci.getVariantId())).findFirst().orElse(null);
            if (p == null || v == null) {
                continue;
            }
            boolean ok = !p.isDeleted() && p.getStatus() == ProductStatus.ACTIVE
                    && v.getStatus() == VariantStatus.ACTIVE && v.getStock() >= ci.getQuantity();
            double unit = p.getDiscountPrice() != null ? p.getDiscountPrice() : p.getPrice();
            String img = p.getImages().stream().filter(ProductImage::isPrimary).map(ProductImage::getUrl)
                    .findFirst().orElse(p.getImages().isEmpty() ? null : p.getImages().get(0).getUrl());
            double line = Math.round(unit * ci.getQuantity() * 100.0) / 100.0;
            out.add(new CartResponse.Item(p.getId(), v.getId(), p.getName(), p.getSlug(), img, v.getColor(),
                    v.getSize(), unit, ci.getQuantity(), v.getStock(), ok, line));
            if (ok) {
                count += ci.getQuantity();
                subtotal += line;
            }
        }
        return new CartResponse(out, count, Math.round(subtotal * 100.0) / 100.0);
    }
}