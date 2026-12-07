package com.example.dynamic_survey.controller;

import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.example.dynamic_survey.dto.LoginRequest;
import com.example.dynamic_survey.dto.RegisterRequest;
import com.example.dynamic_survey.service.AuthService;
import com.example.dynamic_survey.vo.AppResponse;

import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;

@RestController
@RequestMapping("/api/auth")
@RequiredArgsConstructor
public class AuthController {
	private final AuthService authService;

	@PostMapping("/login")
	public AppResponse<?> login(@Valid @RequestBody LoginRequest req) {
		// 帳密錯誤由 BadCredentialsException 一路飛到 GlobalExceptionHandler → 401
		return authService.authenticateUser(req);
	}

	@PostMapping("/register")
	public AppResponse<?> register(@Valid @RequestBody RegisterRequest req) {
		// Email 重複由 BizException(DUPLICATE_ERROR) 交給 GlobalExceptionHandler → 409
		return authService.registerUser(req);
	}
}
