package com.inventory.service;

import java.util.List;

import org.springframework.stereotype.Service;

import com.inventory.entity.Category;
import com.inventory.repository.CategoryRepository;

@Service
public class CategoryService 
{
	public final CategoryRepository categoryRepository;

	public CategoryService(CategoryRepository categoryRepository) 
	{
		this.categoryRepository = categoryRepository;
	}
	
	public List<Category> getAllCategories()
	{
		return categoryRepository.findAll();
	}

	public Category createCategory(Category category)
	{
		if(categoryRepository.findByName(category.getName()).isPresent())
		{
			throw new RuntimeException("Category already exists:"+category.getName());
		}
		return categoryRepository.save(category);
	}
	
	public Category getCategoryByIdCategory(Long id)
	{
		return categoryRepository.findById(id).orElseThrow(()->new RuntimeException("Category not found: "+id));
	}
	
	public void deleteCategory(Long id)
	{
		categoryRepository.deleteById(id);
	}
}
