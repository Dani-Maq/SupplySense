package com.inventory.controller;

import java.util.List;

import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.CrossOrigin;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.inventory.entity.Category;
import com.inventory.service.CategoryService;

@RestController
@RequestMapping("/api/categories")
@CrossOrigin(origins="*")
public class CategoryController 
{
	public final CategoryService categoryService;
	public CategoryController(CategoryService categoryService) 
	{
        this.categoryService = categoryService;
    }
	
	@GetMapping
	public List<Category> getAll()
	{
		return categoryService.getAllCategories();
		
	}
	
	@GetMapping("/{id}")
	public ResponseEntity<Category> getById(@PathVariable Long id)
	{
		return ResponseEntity.ok(categoryService.getCategoryByIdCategory(id));
		
	}
	@PostMapping
	public ResponseEntity<Category> create(@RequestBody Category category)
	{
		return ResponseEntity.ok(categoryService.createCategory(category));		
	}
	
	@DeleteMapping("/{id}")
	public ResponseEntity<Void> delete(@PathVariable Long id)
	{
		categoryService.deleteCategory(id);
		return ResponseEntity.noContent().build();
	}
}
