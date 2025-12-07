package com.major.Agile.Repository;




import org.springframework.data.jpa.repository.JpaRepository;

import com.major.Agile.Entity.User;

public interface AdminRepo extends JpaRepository<User, Integer> {}

