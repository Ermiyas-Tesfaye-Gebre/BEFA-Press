package com.befapress.repository;

import com.befapress.entity.Comment;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.Collection;
import java.util.List;

@Repository
public interface CommentRepository extends JpaRepository<Comment, Long> {

    // News comments
    Page<Comment> findByNewsIdAndParentIsNullAndStatus(Long newsId, String status, Pageable pageable);

    long countByNewsIdAndStatus(Long newsId, String status);

    // Opinion comments
    Page<Comment> findByOpinionIdAndParentIsNullAndStatus(Long opinionId, String status, Pageable pageable);

    long countByOpinionIdAndStatus(Long opinionId, String status);

    // Common
    List<Comment> findByParentId(Long parentId);

    List<Comment> findByNewsId(Long newsId);

    List<Comment> findByOpinionId(Long opinionId);

    List<Comment> findByUserId(Long userId);

    Page<Comment> findByStatus(String status, Pageable pageable);

    Page<Comment> findByIsReportedTrue(Pageable pageable);

    @Modifying(flushAutomatically = true, clearAutomatically = true)
    @Query("UPDATE Comment c SET c.parent = NULL WHERE c.id IN :commentIds")
    void clearParentByIds(@Param("commentIds") Collection<Long> commentIds);

    @Modifying(flushAutomatically = true, clearAutomatically = true)
    @Query("DELETE FROM Comment c WHERE c.id IN :commentIds")
    void deleteByIds(@Param("commentIds") Collection<Long> commentIds);

    // ========== Analytics Methods ==========

    Long countByNewsId(Long newsId);

    Long countByOpinionId(Long opinionId);
}
