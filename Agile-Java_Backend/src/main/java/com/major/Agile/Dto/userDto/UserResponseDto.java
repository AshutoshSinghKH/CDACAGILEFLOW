package com.major.Agile.Dto.userDto;




import lombok.Data;



import com.major.Agile.Entity.User;
import com.major.Agile.Entity.Enum.RoleType;

@Data
public class UserResponseDto {
    private long id;
    private String name;
    private String email;
    private RoleType role;

    public UserResponseDto(User user) {
        this.id = user.getId();
        this.name = user.getName();
        this.email = user.getEmail();
        this.role = user.getRole();
    }

	

	
}

