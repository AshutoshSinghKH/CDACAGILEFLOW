package com.major.Agile.Repository;
import java.util.Optional;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import com.major.Agile.Entity.*;
//import com.major.Agile.Entity.Enum.RoleType;

@Repository
public interface UserRepo extends JpaRepository<User , Long> {
	Optional<User>findById(Long id);
	Optional<User>findByName(String name);
	Optional<User>findByEmail(String email);
	
	
}
