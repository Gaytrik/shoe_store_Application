import { createPayment, verifyPayment } from "../api/storeApi";

function loadScript() {
  return new Promise((resolve, reject) => {
    if (window.Razorpay) return resolve();
    const s = document.createElement("script");
    s.src = "https://checkout.razorpay.com/v1/checkout.js";
    s.onload = resolve;
    s.onerror = () => reject(new Error("Razorpay load nahi hua"));
    document.body.appendChild(s);
  });
}

/** onPaid(order), onFail(message): dono me se ek hi baar call hota hai */
export async function payForOrder(orderId, { onPaid, onFail }) {
  try {
    await loadScript();
    const init = await createPayment(orderId);
    let finished = false;

    const rzp = new window.Razorpay({
      key: init.keyId,
      amount: init.amount,
      currency: init.currency,
      order_id: init.razorpayOrderId,
      name: "ShoeStore",
      description: `Order ${init.orderNumber}`,
      prefill: { name: init.name, email: init.email },
      theme: { color: "#4f46e5" },
      handler: async (resp) => {
        finished = true;
        try {
          const order = await verifyPayment({
            orderId,
            razorpayOrderId: resp.razorpay_order_id,
            razorpayPaymentId: resp.razorpay_payment_id,
            razorpaySignature: resp.razorpay_signature,
          });
          onPaid(order);
        } catch (e) {
          onFail(e.response?.data?.message || "Payment verify nahi hua");
        }
      },
      modal: {
        ondismiss: () => {
          if (!finished) onFail("Payment adhoori reh gayi");
        },
      },
    });
    rzp.on("payment.failed", (r) => {
      if (!finished) onFail(r.error?.description || "Payment fail ho gayi");
    });
    rzp.open();
  } catch (e) {
    onFail(e.response?.data?.message || e.message || "Payment start nahi hui");
  }
}