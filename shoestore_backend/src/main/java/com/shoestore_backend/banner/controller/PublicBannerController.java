package com.shoestore_backend.banner.controller;

import com.shoestore_backend.banner.document.BannerPosition;
import com.shoestore_backend.banner.dto.BannerResponse;
import com.shoestore_backend.banner.service.BannerService;
import com.shoestore_backend.common.response.ApiResponse;
import java.util.List;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/v1/banners")
@RequiredArgsConstructor
public class PublicBannerController {

    private final BannerService bannerService;

    @GetMapping
    public ApiResponse<List<BannerResponse>> live(
            @RequestParam(required = false) BannerPosition position) {
        return ApiResponse.ok("Banners fetched successfully", bannerService.listLive(position));
    }
}