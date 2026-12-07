package com.example.dynamic_survey.controller;

import java.time.LocalDate;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import com.example.dynamic_survey.dto.ResponseDTO;
import com.example.dynamic_survey.service.SurveyService;
import com.example.dynamic_survey.vo.AppResponse;

import jakarta.servlet.http.HttpSession;

@RestController
@RequestMapping("/api/surveys")
public class SurveyController {
	@Autowired
	SurveyService surveyService;

	// 前台查詢頁：只回傳已發佈的問卷，三個篩選條件皆可省略
	@GetMapping
	public AppResponse<?> getPublishedSurveys(@RequestParam(name = "title", required = false) String title,
			@RequestParam(name = "startDate", required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate startDate,
			@RequestParam(name = "endDate", required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate endDate) {
		return surveyService.getPublishedSurveys(title, startDate, endDate);
	}

	// 首頁：只回傳進行中的問卷
	@GetMapping("/active")
	public AppResponse<?> getActiveSurveys() {
		return surveyService.getActiveSurveys();
	}

	@GetMapping("/{id}/details")
	public AppResponse<?> getSurveyDetails(@PathVariable("id") Long id) {
		return surveyService.getSurveyDetails(id);
	}

	// ... 作答流程見下一頁
	@PostMapping("/session-store")
	public AppResponse<?> storeInSession(@RequestBody ResponseDTO submission, HttpSession session) {
		return surveyService.saveToSession(submission, session);
	}

	@GetMapping("/session-get")
	public AppResponse<?> getFromSession(HttpSession session) {
		return surveyService.getFromSession(session);
	}

	@PostMapping("/confirm")
	public AppResponse<?> confirmSubmit(HttpSession session) {
		return surveyService.commitFromSession(session);
	}

	@PostMapping("/{id}/submit")
	public AppResponse<?> submitResponse(@PathVariable("id") Long id, @RequestBody ResponseDTO submission) {
		return surveyService.submitResponse(id, submission);
	}

	@GetMapping("/history")
	public AppResponse<?> getUserHistory() {
		return surveyService.getUserHistory();
	}
}
