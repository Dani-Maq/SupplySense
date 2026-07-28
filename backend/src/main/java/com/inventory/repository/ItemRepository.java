package com.inventory.repository;

import java.util.Optional;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;

import com.inventory.entity.Item;
import java.util.List;

public interface ItemRepository extends JpaRepository<Item, Long> 
{
	Optional<Item>  findBySku(String sku);
	
	@Query("SELECT i FROM Item i LEFT JOIN FETCH i.category")
    List<Item> findAll();
	
	List<Item> findByQuantityLessThanEqual(Integer quantity);
	
	List<Item> findByCategoryId(Long CategoryId);
	
	List<Item> findByNameContainingIgnoreCase(String name);
	
	

}
