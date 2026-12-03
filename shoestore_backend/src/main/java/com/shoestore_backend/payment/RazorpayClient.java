package com.shoestore_backend.payment;

import com.shoestore_backend.common.exception.ExternalServiceException;
import java.nio.charset.StandardCharsets;
import java.security.MessageDigest;
import java.util.HexFormat;
import java.util.Map;
import javax.crypto.Mac;
import javax.crypto.spec.SecretKeySpec;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.MediaType;
import org.springframework.stereotype.Component;
import org.springframework.web.client.RestClient;

@Component
public class RazorpayClient {

    private final RestClient rest;
    private final String keyId;
    private final String keySecret;
    private final String webhookSecret;

    public RazorpayClient(@Value("${razorpay.key-id}") String keyId,
                          @Value("${razorpay.key-secret}") String keySecret,
                          @Value("${razorpay.webhook-secret:}") String webhookSecret) {
        this.keyId = keyId;
        this.keySecret = keySecret;
        this.webhookSecret = webhookSecret;
        this.rest = RestClient.builder()
                .baseUrl("https://api.razorpay.com/v1")
                .defaultHeaders(h -> h.setBasicAuth(keyId, keySecret))
                .build();
    }

    public String getKeyId() {
        return keyId;
    }

    @SuppressWarnings("unchecked")
    public String createOrder(long paise, String receipt) {
        try {
            Map<String, Object> res = rest.post().uri("/orders")
                    .contentType(MediaType.APPLICATION_JSON)
                    .body(Map.of("amount", paise, "currency", "INR", "receipt", receipt))
                    .retrieve().body(Map.class);
            return (String) res.get("id");
        } catch (RuntimeException e) {
            throw new ExternalServiceException("Could not start payment", "RAZORPAY_ORDER_FAILED", e);
        }
    }

    public void refund(String paymentId, long paise) {
        try {
            rest.post().uri("/payments/{id}/refund", paymentId)
                    .contentType(MediaType.APPLICATION_JSON)
                    .body(Map.of("amount", paise))
                    .retrieve().toBodilessEntity();
        } catch (RuntimeException e) {
            throw new ExternalServiceException("Refund failed", "RAZORPAY_REFUND_FAILED", e);
        }
    }

    public boolean verifyPayment(String orderId, String paymentId, String signature) {
        return safeEquals(hmac(orderId + "|" + paymentId, keySecret), signature);
    }

    public boolean verifyWebhook(String rawBody, String signature) {
        return !webhookSecret.isBlank() && safeEquals(hmac(rawBody, webhookSecret), signature);
    }

    private String hmac(String data, String secret) {
        try {
            Mac mac = Mac.getInstance("HmacSHA256");
            mac.init(new SecretKeySpec(secret.getBytes(StandardCharsets.UTF_8), "HmacSHA256"));
            return HexFormat.of().formatHex(mac.doFinal(data.getBytes(StandardCharsets.UTF_8)));
        } catch (Exception e) {
            throw new IllegalStateException(e);
        }
    }

    private boolean safeEquals(String a, String b) {
        return b != null && MessageDigest.isEqual(a.getBytes(StandardCharsets.UTF_8),
                b.getBytes(StandardCharsets.UTF_8));
    }
}