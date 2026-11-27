package com.studentseva.bookmarks;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.UUID;

@Repository
public interface BookmarkRepository extends JpaRepository<Bookmark, UUID> {

    boolean existsByUserIdAndBusinessId(UUID userId, UUID businessId);

    void deleteByUserIdAndBusinessId(UUID userId, UUID businessId);

    @Query("""
            SELECT bm FROM Bookmark bm
            JOIN FETCH bm.business b
            WHERE bm.user.id = :userId
            ORDER BY bm.createdAt DESC
            """)
    List<Bookmark> findByUserIdWithBusinessOrderByCreatedAtDesc(@Param("userId") UUID userId);
}
