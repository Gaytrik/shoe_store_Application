package com.shoestore_backend.wishlist.document;

import java.util.ArrayList;
import java.util.List;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;
import org.springframework.data.annotation.Id;
import org.springframework.data.mongodb.core.index.Indexed;
import org.springframework.data.mongodb.core.mapping.Document;

@Document(collection = "wishlists")
@Getter @Setter @NoArgsConstructor
public class Wishlist {
    @Id
    private String id;

    @Indexed(unique = true)
    private String userId;

    private List<String> productIds = new ArrayList<>();

    public Wishlist(String userId) {
        this.userId = userId;
    }
}