package com.major.Agile.Utils;


import java.security.Key;


import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Component;

import com.major.Agile.Dto.userDto.JwtUserInfo;

import com.major.Agile.Entity.Enum.RoleType;

import io.jsonwebtoken.*;
import io.jsonwebtoken.Jwts;
//import io.jsonwebtoken.SignatureException;
//import com.app.Expense_tracker.utils.JwtUtil;
import io.jsonwebtoken.security.Keys;

@Component
public class JwtAuthValidate{
	
	@Value("${jwt.secret}")
    private String secret;
	
	//use make token Strong;
    private Key getSigningKey() {
        return Keys.hmacShaKeyFor(secret.getBytes());
    }


	public JwtUserInfo validation(String authHeader) {
		try {
			
			// Checking token is present or start with bearer;
			if(authHeader==null || !authHeader.startsWith("Bearer ")) {
				throw new RuntimeException("Missing or invalid Authorization header");
			}
			
			//taking only token;
			
			String token = authHeader.substring(7);
			
			Claims claim = Jwts.parserBuilder()
					.setSigningKey(getSigningKey())
					.build()
					.parseClaimsJws(token)
					.getBody();
			
			 String username = claim.getSubject();
		     String roleStr = (String) claim.get("role");
		     
		     RoleType roleType = RoleType.valueOf(roleStr.toUpperCase());

		     
		     
			
			
		     return new JwtUserInfo(username, roleType);
		     
		
		
		} catch (ExpiredJwtException e) {
			throw new RuntimeException("Token has expired");
		} catch (MalformedJwtException e) {
			throw new RuntimeException("Token format is invalid");
		
		} catch (IllegalArgumentException e) {
			throw new RuntimeException("Token is null or empty");
		}catch (Exception e) {
		      throw new RuntimeException("Invalid token: " + e.getMessage());
		}

	}



}
