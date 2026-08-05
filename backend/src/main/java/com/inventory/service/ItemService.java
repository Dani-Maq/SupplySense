package com.inventory.service;

import com.inventory.repository.CategoryRepository;
import java.util.List;

import org.springframework.stereotype.Service;

import com.inventory.entity.Item;
import com.inventory.repository.ItemRepository;

import jakarta.transaction.Transactional;

@Service
public class ItemService 
{
	private final CategoryRepository categoryRepository;
	public final ItemRepository itemRepository;
	
	public ItemService(ItemRepository itemRepository, CategoryRepository categoryRepository) 
	{
        this.itemRepository = itemRepository;
		this.categoryRepository = categoryRepository;
    }
	
	@Transactional
	public List<Item> getAllItems()
	{
		return itemRepository.findAll();
	}
	
	public Item getItemById(Long id)
	{
		return itemRepository.findById(id).orElseThrow(()-> new RuntimeException("Item not found : "+id));
	}
	
	@Transactional
	public Item createItem(Item item) {
	    if (itemRepository.findBySku(item.getSku()).isPresent()) {
	        throw new RuntimeException("SKU already exists: " + item.getSku());
	    }
	    if (item.getCategory() != null) {
	        Long catId = item.getCategory().getId();
	        if (catId != null && catId > 0) {
	            categoryRepository.findById(catId)
	                .ifPresent(item::setCategory);
	        }
	    }
	    return itemRepository.save(item);
	}
	
	@Transactional
	public Item updateItem(Long id, Item updated) {
	    Item existing = getItemById(id);
	    existing.setName(updated.getName());
	    existing.setDescription(updated.getDescription());
	    existing.setUnitPrice(updated.getUnitPrice());
	    existing.setReorderLevel(updated.getReorderLevel());
	    existing.setReorderQuantity(updated.getReorderQuantity());	    
	    if (updated.getCategory() != null) 
	    {
	        Long catId = updated.getCategory().getId();
	        if (catId != null && catId > 0) 
	        {
	            categoryRepository.findById(catId).ifPresent(existing::setCategory);
	        }
	    }

	    return itemRepository.save(existing);
	}
	
	@Transactional
	public void deleteItem(Long id)
	{
		itemRepository.deleteById(id);
	}
	
	//Return items that are at or below their reorder level
	@Transactional
	public List<Item> getLowStockItems()
	{
		return itemRepository.findAll().stream().filter(i->i.getQuantity()<=i.getReorderLevel()).toList();
	}
	
	//Adjust Stock:+ve =stock in , -ve =stock out
	@Transactional
	public Item adjustStock(Long id,int adjustment)
	{
		Item item=getItemById(id);
		int newQty=item.getQuantity()+adjustment;
		if(newQty<0)
		{
			throw new RuntimeException("Insufficient stock for item: "+item.getName());
		}
		item.setQuantity(newQty);
		return itemRepository.save(item);
	}
	@Transactional
	public List<Item> searchItems(String name)
	{
		return itemRepository.findByNameContainingIgnoreCase(name);
	}
	@Transactional
	public Integer getSuggestedReorderQuantity(Item item) 
	{
	    if (item.getReorderQuantity() != null) {
	        return item.getReorderQuantity();   // use manually set value
	    }
	    // auto-calculate: reorderLevel × 2 - currentStock
	    int suggested = (item.getReorderLevel() * 2) - item.getQuantity();
	    return Math.max(suggested, item.getReorderLevel());  // minimum = reorder level
	}
}
