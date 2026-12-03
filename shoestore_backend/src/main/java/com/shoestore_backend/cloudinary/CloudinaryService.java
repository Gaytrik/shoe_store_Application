package com.shoestore_backend.cloudinary;

import org.springframework.web.multipart.MultipartFile;

public interface CloudinaryService {

    UploadResult upload(MultipartFile file, String productId);

    void delete(String publicId);
    UploadResult uploadToFolder(MultipartFile file, String folder);
}