package com.major.Agile.Repository;


import java.util.Optional;

import org.springframework.data.jpa.repository.JpaRepository;


import com.major.Agile.Entity.User;


public interface RoleRepo extends JpaRepository<User, Long> {
    Optional<User> findByName(String name);
}
