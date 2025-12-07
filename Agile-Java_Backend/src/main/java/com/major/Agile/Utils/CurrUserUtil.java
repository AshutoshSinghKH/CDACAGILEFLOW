package com.major.Agile.Utils;



import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Component;

@Component
public class CurrUserUtil{
	
	
	public String getCurrUser() {
		return (String) SecurityContextHolder.getContext().getAuthentication().getPrincipal();
    }
	
}



