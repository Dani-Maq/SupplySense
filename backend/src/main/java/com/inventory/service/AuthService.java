package com.inventory.service;

import java.util.List;

import org.springframework.stereotype.Service;

import com.inventory.entity.User;
import com.inventory.repository.UserRepository;

import jakarta.transaction.Transactional;

@Service
public class AuthService 
{
	private final UserRepository userRepository;
	
	public AuthService(UserRepository userRepository)
	{
		this.userRepository=userRepository;
	}
	@Transactional
	public User login(String username, String password)
	{
		User user=userRepository.findByUsername(username).orElseThrow(()->new RuntimeException("Invalid username or password"));
		if(!user.getPassword().equals(password))
		{
			throw new RuntimeException("Invalid username or password");
		}
		if(!user.isActive())
		{
			throw new RuntimeException("Account is disabled");
		}
		return user;
	}
	
	@Transactional
	public User createUser(User user)
	{
		if (userRepository.existsByUsername(user.getUsername())) 
            throw new RuntimeException("Username already exists");		
		return userRepository.save(user);
	}
	
	@Transactional
	public List<User> getAllUsers()
	{
		return userRepository.findAll();
	}
	
	@Transactional
	public void deleteUser(Long id)
	{
		userRepository.deleteById(id);
	}
	
	@Transactional
	public User updateRole(Long id,User.Role role)
	{
		User user=userRepository.findById(id).orElseThrow(()->new RuntimeException("User not found"));
		user.setRole(role);
		return userRepository.save(user);
	}

}
