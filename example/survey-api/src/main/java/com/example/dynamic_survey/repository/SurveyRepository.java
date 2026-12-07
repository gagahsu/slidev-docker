package com.example.dynamic_survey.repository;

import java.time.LocalDate;
import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import com.example.dynamic_survey.entity.Survey;

public interface SurveyRepository extends JpaRepository<Survey, Long> {

	// 查詢「已發佈」且「在有效日期內」的問卷 (前台首頁用)
	@Query("SELECT s FROM Survey s WHERE s.status = 'PUBLISHED' "
			+ "AND s.startDate <= CURRENT_DATE AND s.endDate >= CURRENT_DATE")
	List<Survey> findActiveSurveys();

	// 多條件篩選 (前台查詢頁用)：只查「已發佈」的問卷，草稿不外流
	@Query("SELECT s FROM Survey s WHERE s.status = 'PUBLISHED' AND " + "(:title IS NULL OR s.title LIKE %:title%) AND "
			+ "(:startDate IS NULL OR s.startDate >= :startDate) AND " + "(:endDate IS NULL OR s.endDate <= :endDate)")
	List<Survey> findPublishedByFilters(@Param("title") String title, @Param("startDate") LocalDate startDate,
			@Param("endDate") LocalDate endDate);

	// 多條件動態篩選 (後台搜尋用)：標題關鍵字 + 日期區間
	@Query("SELECT s FROM Survey s WHERE " + "(:title IS NULL OR s.title LIKE %:title%) AND "
			+ "(:startDate IS NULL OR s.startDate >= :startDate) AND " + "(:endDate IS NULL OR s.endDate <= :endDate)")
	List<Survey> findByFilters(@Param("title") String title, @Param("startDate") LocalDate startDate,
			@Param("endDate") LocalDate endDate);
}