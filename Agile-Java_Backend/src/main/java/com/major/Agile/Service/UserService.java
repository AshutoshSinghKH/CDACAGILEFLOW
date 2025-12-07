package com.major.Agile.Service;
import java.util.List;
import java.util.Optional;

import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.web.server.ResponseStatusException;

import com.major.Agile.Dto.LoginDto;
import com.major.Agile.Dto.RegisterDto;
import com.major.Agile.Dto.userDto.UserResponseDto;
import com.major.Agile.Entity.*;
import com.major.Agile.Entity.Enum.RoleType;
import com.major.Agile.Repository.RoleRepo;
import com.major.Agile.Repository.UserRepo;
import com.major.Agile.Utils.CurrUserUtil;
import com.major.Agile.Utils.JwtUtil;
import com.major.Agile.Config.AppConfig;



@Service
public class UserService{
	
	private final UserRepo uRepo;
	private final AppConfig pass;
	private final JwtUtil jwt;
	private final CurrUserUtil cUser;
//	private final RoleRepo roleRepo;
	
	public UserService(UserRepo uRepo , AppConfig pass , JwtUtil jwt , CurrUserUtil cUser , RoleRepo roleRepo) {
		this.uRepo = uRepo;
		this.pass = pass;
		this.jwt = jwt;
		this.cUser = cUser;
//		this.roleRepo = roleRepo;
	}
	public User createUser(RegisterDto request) {
		
		
		if (request.getRole() == null) {
		    throw new RuntimeException("User role is required");
		}
		if (request.getName() == null || request.getName().trim().isEmpty()) {
			throw new RuntimeException("Name is required");
		}
		if (request.getEmail() == null || request.getEmail().trim().isEmpty()) {
			throw new RuntimeException("Email is required");
		}
		if (request.getPassword() == null || request.getPassword().trim().isEmpty()) {
			throw new RuntimeException("Password is required");
		}
		
		
		Optional<User> existingUserByName = uRepo.findByName(request.getName());
		if(existingUserByName.isPresent()) {
			throw new RuntimeException("User with this name already exists");
		}
		if (uRepo.findByEmail(request.getEmail()).isPresent()) {
		    throw new RuntimeException("User with this email already exists");
		}
		
		
		
		User user = new User();
	    user.setName(request.getName());
	    user.setEmail(request.getEmail());
	    user.setPassword(pass.passwordEncoder().encode(request.getPassword()));
	    user.setGender(request.getGender());
	    user.setRole(request.getRole());
		
		return uRepo.save(user);
	}
	
	public String loginUser ( LoginDto user) {
		if (user.getName() == null || user.getPassword() == null) {
            throw new IllegalArgumentException("name and password must not be null");
        }
		Optional<User> loggedUser = uRepo.findByName(user.getName());
		
		if(!loggedUser.isPresent()) {
			throw new ResponseStatusException(HttpStatus.NOT_FOUND,"User with given name does not exist");

		}
		
		boolean isValid = pass.passwordEncoder().matches(user.getPassword(),loggedUser.get().getPassword());
		
		if(!isValid) {
			throw new RuntimeException("password incorrect!");
		}
		
		String token = jwt.createToken(loggedUser.get().getName(), loggedUser.get().getEmail(), loggedUser.get().getRole());
		
		return token;
		
		
	}
	
	public void deleteUser(Long userId) {
		
		 String currentUsername = cUser.getCurrUser();

		    User currentUser = uRepo.findByName(currentUsername)
		        .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Current user not found"));

		    User targetUser = uRepo.findById(userId)
		        .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "User to delete not found"));

		    // Prevent self-deletion
		    if (currentUser.getId().equals(targetUser.getId())) {
		        throw new ResponseStatusException(HttpStatus.FORBIDDEN, "You cannot delete your own account");
		    }

		    RoleType currentRole = currentUser.getRole();
		    RoleType targetRole = targetUser.getRole();

		    if (currentRole == RoleType.ADMIN && targetRole == RoleType.PROJECT_MANAGER) {
		        uRepo.delete(targetUser);
		    } else if (currentRole == RoleType.PROJECT_MANAGER && targetRole == RoleType.DEVELOPER) {
		        uRepo.delete(targetUser);
		    } else {
		        throw new ResponseStatusException(HttpStatus.FORBIDDEN, "You do not have permission to delete this user");
		    }
		

	}
	
	
	public List<UserResponseDto> getAllDevelopersForPM() {
	    
	    String currentUsername = cUser.getCurrUser();

	    
	    User currentUser = uRepo.findByName(currentUsername)
	            .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Current user not found"));

	    
	    if (currentUser.getRole() != RoleType.PROJECT_MANAGER) {
	        throw new ResponseStatusException(HttpStatus.FORBIDDEN, "Only Project Managers can view developers");
	    }
	    return uRepo.findAll().stream()
	            .filter(user -> user.getRole() == RoleType.DEVELOPER)
	            .map(UserResponseDto::new) 
	            .toList();	}
	
//public UserResponseDto updateuser(RegisterDto updatedUser) {
//		
//		if (updatedUser.getName() == null) {
//            throw new IllegalArgumentException("Username must not be null");
//        }
//		
//		String curr_user = cUser.getCurrUser();
//			
//		User Exuser = uRepo.findByName(curr_user).orElseThrow(()-> new ResponseStatusException (HttpStatus.NOT_FOUND,"User not found!"));
//			
//			
//		Exuser.setName(updatedUser.getName());
//		Exuser.setEmail(updatedUser.getEmail());
//		Exuser.setGender(updatedUser.getGender());
//		
//		User response = uRepo.save(Exuser);
//		
//		return new UserResponseDto(response);
//			
//			
//		
//	}
}