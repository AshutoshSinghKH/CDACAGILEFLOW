package com.major.Agile.Service;
import java.util.ArrayList;
import java.util.List;
import java.util.Optional;

import org.springframework.stereotype.Service;

import com.major.Agile.Entity.User;
import com.major.Agile.Entity.Enum.RoleType;
import com.major.Agile.Repository.UserRepo;




@Service
public class AdminService {

    private final UserRepo uRepo;
    
    public AdminService(UserRepo uRepo) {
    	this.uRepo=uRepo;
    }
    public List<User> getAllProjectManagers() {
        List<User> users = uRepo.findAll();
        List<User> nonAdmin = new ArrayList<>();
        
        for(User user : users) {
            if(user.getRole() == RoleType.PROJECT_MANAGER) {
                 System.out.println("Checking user: " + user.getEmail() + ", Role: " + user.getRole());
                nonAdmin.add(user);
            }
        }
        
        return nonAdmin;
    }
    
    public User getUserById(long id) {
		Optional<User> user = uRepo.findById(id);
		if(user.isPresent() && user.get().getRole() == RoleType.PROJECT_MANAGER) {
			return user.get();
		} else {
			throw new RuntimeException("Manager not found with ID: " + id);
		}
	
	}

    public void RemoveManager(Long id) {
    	Optional<User> user = uRepo.findById(id);
    	 if (user.isPresent()) {
    	        

    	        if (user.get().getRole() == RoleType.PROJECT_MANAGER) {
    	        	uRepo.deleteById(id);
    	        } else {
    	            throw new RuntimeException("Cannot delete an admin or dev user.");
    	        }

    	    } else {
    	        throw new RuntimeException("Manager not found with ID: " + id);
    	    }
    }
	

    
}