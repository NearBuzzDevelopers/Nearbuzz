package com.studentseva.admin;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.stereotype.Repository;

import java.util.Optional;
import java.util.UUID;

@Repository
public interface CampusBroadcastRepository extends JpaRepository<CampusBroadcast, UUID> {

    Optional<CampusBroadcast> findFirstByActiveTrueOrderByCreatedAtDesc();

    @Modifying
    @Query("UPDATE CampusBroadcast b SET b.active = false WHERE b.active = true")
    int deactivateAllActive();
}
