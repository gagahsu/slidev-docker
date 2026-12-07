package com.example.dynamic_survey.entity;

import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;

import jakarta.persistence.CascadeType;
import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.FetchType;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.OneToMany;
import jakarta.persistence.Table;
import lombok.Data;

@Entity
@Table(name = "survey_responses")
@Data
public class SurveyResponse {
	@Id
	@GeneratedValue(strategy = GenerationType.IDENTITY)
	private Long id;

	@ManyToOne(fetch = FetchType.LAZY)
	@JoinColumn(name = "survey_id", nullable = false)
	private Survey survey;

	// === 作答者基本資訊 (直接存於此，支援免登入作答) ===
	@Column(nullable = false)
	private String name; // 姓名
	@Column(nullable = false)
	private String phone; // 手機
	@Column(nullable = false)
	private String email; // Email (重複作答檢查依據)
	@Column
	private Integer age; // 年齡 (選填)
	@Column(nullable = false)
	private LocalDateTime submittedAt;
	// [可選] 若為登入會員，連結其帳號
	@ManyToOne(fetch = FetchType.LAZY)
	@JoinColumn(name = "user_id", nullable = true)
	private User user;

	@OneToMany(mappedBy = "surveyResponse", cascade = CascadeType.ALL, orphanRemoval = true)
	private List<ResponseAnswer> answers = new ArrayList<>();
}
