package com.shoestore_backend.cloudinary;

import com.cloudinary.Cloudinary;
import com.cloudinary.utils.ObjectUtils;
import com.shoestore_backend.common.exception.ExternalServiceException;
import java.io.IOException;
import java.util.Map;
import lombok.RequiredArgsConstructor;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;

@Service
@RequiredArgsConstructor
public class CloudinaryServiceImpl implements CloudinaryService {

    private final Cloudinary cloudinary;

    @Value("${cloudinary.folder:shoes/products}")
    private String baseFolder;

    @Override
    public UploadResult upload(MultipartFile file, String productId) {
        try {
            Map<?, ?> result = cloudinary.uploader().upload(file.getBytes(), ObjectUtils.asMap(
                    "folder", baseFolder + "/" + productId,
                    "resource_type", "image",
                    "unique_filename", true,
                    "overwrite", false));
            return new UploadResult((String) result.get("public_id"), (String) result.get("secure_url"));
        } catch (IOException | RuntimeException e) {
            throw new ExternalServiceException("Image upload failed", "CLOUDINARY_UPLOAD_FAILED", e);
        }
    }

    @Override
    public void delete(String publicId) {
        try {
            Map<?, ?> result = cloudinary.uploader().destroy(publicId,
                    ObjectUtils.asMap("resource_type", "image", "invalidate", true));
            Object status = result.get("result");
            if (!"ok".equals(status) && !"not found".equals(status)) {
                throw new IllegalStateException("Unexpected Cloudinary result: " + status);
            }
        } catch (IOException | RuntimeException e) {
            throw new ExternalServiceException("Image delete failed", "CLOUDINARY_DELETE_FAILED", e);
        }
    }


    @Override
    public UploadResult uploadToFolder(MultipartFile file, String folder) {
        try {
            Map<?, ?> result = cloudinary.uploader().upload(file.getBytes(), ObjectUtils.asMap(
                    "folder", folder,
                    "resource_type", "image",
                    "unique_filename", true,
                    "overwrite", false));
            return new UploadResult((String) result.get("public_id"), (String) result.get("secure_url"));
        } catch (IOException | RuntimeException e) {
            throw new ExternalServiceException("Image upload failed", "CLOUDINARY_UPLOAD_FAILED", e);
        }
    }
}