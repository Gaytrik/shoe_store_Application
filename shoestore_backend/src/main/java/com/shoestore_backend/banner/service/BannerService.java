package com.shoestore_backend.banner.service;

import com.shoestore_backend.banner.document.Banner;
import com.shoestore_backend.banner.document.BannerPosition;
import com.shoestore_backend.banner.document.BannerStatus;
import com.shoestore_backend.banner.dto.BannerResponse;
import com.shoestore_backend.banner.repository.BannerRepository;
import com.shoestore_backend.cloudinary.CloudinaryService;
import com.shoestore_backend.cloudinary.UploadResult;
import com.shoestore_backend.common.exception.BadRequestException;
import com.shoestore_backend.common.exception.ResourceNotFoundException;
import java.time.LocalDate;
import java.time.ZoneId;
import java.util.Comparator;
import java.util.List;
import java.util.Set;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.data.domain.Sort;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;

@Slf4j
@Service
@RequiredArgsConstructor
public class BannerService {

    private static final long MAX_SIZE = 5L * 1024 * 1024;
    private static final Set<String> ALLOWED = Set.of("image/jpeg", "image/png", "image/webp");
    private static final ZoneId IST = ZoneId.of("Asia/Kolkata");

    private final BannerRepository bannerRepository;
    private final CloudinaryService cloudinaryService;

    @Value("${cloudinary.banner-folder:shoes/banners}")
    private String bannerFolder;

    public BannerResponse create(String title, String linkUrl, BannerPosition position,
                                 LocalDate startDate, LocalDate endDate, Integer sortOrder,
                                 MultipartFile file) {
        validateFields(title, position, startDate, endDate);
        validateFile(file);

        UploadResult up = cloudinaryService.uploadToFolder(file, bannerFolder);
        try {
            Banner saved = bannerRepository.save(Banner.builder()
                    .title(title.trim())
                    .linkUrl(clean(linkUrl))
                    .position(position)
                    .startDate(startDate)
                    .endDate(endDate)
                    .sortOrder(sortOrder == null ? 0 : sortOrder)
                    .imageUrl(up.url())
                    .publicId(up.publicId())
                    .status(BannerStatus.ACTIVE)
                    .build());
            return BannerResponse.from(saved);
        } catch (RuntimeException e) {
            safeDelete(up.publicId());   // DB fail hua to orphan image na rahe
            throw e;
        }
    }

    public BannerResponse update(String id, String title, String linkUrl, BannerPosition position,
                                 LocalDate startDate, LocalDate endDate, Integer sortOrder,
                                 MultipartFile file) {
        Banner banner = findOrThrow(id);
        validateFields(title, position, startDate, endDate);

        String oldPublicId = null;
        UploadResult up = null;
        if (file != null && !file.isEmpty()) {
            validateFile(file);
            up = cloudinaryService.uploadToFolder(file, bannerFolder);
            oldPublicId = banner.getPublicId();
            banner.setImageUrl(up.url());
            banner.setPublicId(up.publicId());
        }

        banner.setTitle(title.trim());
        banner.setLinkUrl(clean(linkUrl));
        banner.setPosition(position);
        banner.setStartDate(startDate);
        banner.setEndDate(endDate);
        banner.setSortOrder(sortOrder == null ? 0 : sortOrder);

        try {
            Banner saved = bannerRepository.save(banner);
            if (oldPublicId != null) {
                safeDelete(oldPublicId);
            }
            return BannerResponse.from(saved);
        } catch (RuntimeException e) {
            if (up != null) {
                safeDelete(up.publicId());
            }
            throw e;
        }
    }

    public List<BannerResponse> listAll() {
        return bannerRepository.findAll(Sort.by("createdAt").descending())
                .stream().map(BannerResponse::from).toList();
    }

    public BannerResponse getById(String id) {
        return BannerResponse.from(findOrThrow(id));
    }

    public BannerResponse updateStatus(String id, BannerStatus status) {
        Banner banner = findOrThrow(id);
        banner.setStatus(status);
        return BannerResponse.from(bannerRepository.save(banner));
    }

    public void delete(String id) {
        Banner banner = findOrThrow(id);
        cloudinaryService.delete(banner.getPublicId());
        bannerRepository.delete(banner);
    }

    /** Customers ke liye: sirf ACTIVE aur aaj ki date range wale banners. */
    public List<BannerResponse> listLive(BannerPosition position) {
        LocalDate today = LocalDate.now(IST);
        List<Banner> source = position == null
                ? bannerRepository.findByStatus(BannerStatus.ACTIVE)
                : bannerRepository.findByStatusAndPosition(BannerStatus.ACTIVE, position);

        return source.stream()
                .filter(b -> !today.isBefore(b.getStartDate()) && !today.isAfter(b.getEndDate()))
                .sorted(Comparator.comparingInt(Banner::getSortOrder))
                .map(BannerResponse::from)
                .toList();
    }

    // ---------- helpers ----------

    private void validateFields(String title, BannerPosition position,
                                LocalDate start, LocalDate end) {
        if (title == null || title.trim().length() < 2 || title.trim().length() > 100) {
            throw new BadRequestException("Title must be 2 to 100 characters", "INVALID_TITLE");
        }
        if (position == null) {
            throw new BadRequestException("Position is required", "POSITION_REQUIRED");
        }
        if (start == null || end == null) {
            throw new BadRequestException("Start and end date are required", "DATES_REQUIRED");
        }
        if (end.isBefore(start)) {
            throw new BadRequestException("End date cannot be before start date", "INVALID_DATE_RANGE");
        }
    }

    private void validateFile(MultipartFile file) {
        if (file == null || file.isEmpty()) {
            throw new BadRequestException("Banner image is required", "IMAGE_REQUIRED");
        }
        if (file.getSize() > MAX_SIZE) {
            throw new BadRequestException("Image must be 5 MB or smaller", "FILE_TOO_LARGE");
        }
        String type = file.getContentType();
        if (type == null || !ALLOWED.contains(type.toLowerCase())) {
            throw new BadRequestException("Only JPG, PNG and WebP images are allowed", "INVALID_IMAGE_TYPE");
        }
    }

    private String clean(String s) {
        return s == null || s.isBlank() ? null : s.trim();
    }

    private void safeDelete(String publicId) {
        try {
            cloudinaryService.delete(publicId);
        } catch (RuntimeException e) {
            log.warn("Could not delete Cloudinary image {}", publicId, e);
        }
    }

    private Banner findOrThrow(String id) {
        return bannerRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Banner not found", "BANNER_NOT_FOUND"));
    }
}