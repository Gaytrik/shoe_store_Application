package com.shoestore_backend.banner.controller;

import com.shoestore_backend.banner.document.BannerPosition;
import com.shoestore_backend.banner.document.BannerStatus;
import com.shoestore_backend.banner.dto.BannerResponse;
import com.shoestore_backend.banner.service.BannerService;
import com.shoestore_backend.common.response.ApiResponse;
import java.time.LocalDate;
import java.util.List;
import lombok.RequiredArgsConstructor;
import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PatchMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.multipart.MultipartFile;

@RestController
@RequestMapping("/api/v1/admin/banners")
@RequiredArgsConstructor
public class AdminBannerController {

    private final BannerService bannerService;

    @PostMapping(consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    @ResponseStatus(HttpStatus.CREATED)
    public ApiResponse<BannerResponse> create(
            @RequestParam String title,
            @RequestParam(required = false) String linkUrl,
            @RequestParam BannerPosition position,
            @RequestParam @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate startDate,
            @RequestParam @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate endDate,
            @RequestParam(required = false) Integer sortOrder,
            @RequestParam("file") MultipartFile file) {
        return ApiResponse.ok("Banner created successfully",
                bannerService.create(title, linkUrl, position, startDate, endDate, sortOrder, file));
    }

    @GetMapping
    public ApiResponse<List<BannerResponse>> list() {
        return ApiResponse.ok("Banners fetched successfully", bannerService.listAll());
    }

    @GetMapping("/{id}")
    public ApiResponse<BannerResponse> get(@PathVariable String id) {
        return ApiResponse.ok("Banner fetched successfully", bannerService.getById(id));
    }

    @PutMapping(value = "/{id}", consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    public ApiResponse<BannerResponse> update(
            @PathVariable String id,
            @RequestParam String title,
            @RequestParam(required = false) String linkUrl,
            @RequestParam BannerPosition position,
            @RequestParam @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate startDate,
            @RequestParam @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate endDate,
            @RequestParam(required = false) Integer sortOrder,
            @RequestParam(value = "file", required = false) MultipartFile file) {
        return ApiResponse.ok("Banner updated successfully",
                bannerService.update(id, title, linkUrl, position, startDate, endDate, sortOrder, file));
    }

    @PatchMapping("/{id}/status")
    public ApiResponse<BannerResponse> status(@PathVariable String id,
                                              @RequestParam BannerStatus status) {
        return ApiResponse.ok("Banner status updated", bannerService.updateStatus(id, status));
    }

    @DeleteMapping("/{id}")
    public ApiResponse<Void> delete(@PathVariable String id) {
        bannerService.delete(id);
        return ApiResponse.ok("Banner deleted successfully", null);
    }
}