package com.example.dynamic_survey.dto;

import java.util.List;

import jakarta.validation.constraints.NotBlank;

public record ResponseDTO(Long surveyId, @NotBlank(message = "姓名不可為空") String name,
		@NotBlank(message = "手機不可為空") String phone, @NotBlank(message = "Email 不可為空") String email, // 必填 (亦作為重複檢查依據)
		Integer age, // 選填
		List<AnswerDTO> answers) {
}
