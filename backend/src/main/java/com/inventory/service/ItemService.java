package com.inventory.service;

import java.util.List;

import org.springframework.stereotype.Service;

import com.inventory.entity.Item;
import com.inventory.repository.ItemRepository;

@Service
public class ItemService 
{
	public final ItemRepository itemRepository;
	
	public ItemService(ItemRepository itemRepository) 
	{
        this.itemRepository = itemRepository;
    }
	
	public List<Item> getAllItems()
	{
		return itemRepository.findAll();
	}
	
	public Item getItemById(Long id)
	{
		return itemRepository.findById(id).orElseThrow(()-> new RuntimeException("Item not found : "+id));
	}
	
	public Item createItem(Item item)
	{
		if(itemRepository.findBySku(item.getSku()).isPresent())
		{
			throw new RuntimeException("SKU already exists: "+item.getSku());
		}
		return itemRepository.save(item);
	}
	
	public Item updateItem(Long id,Item updated)
	{
		Item existing = getItemById(id);
		existing.setName(updated.getName());
		existing.setDescription(updated.getDescription());
		existing.setUnitPrice(updated.getUnitPrice());
		existing.setReorderLevel(updated.getReorderLevel());
		existing.setCategory(updated.getCategory());
		return itemRepository.save(existing);		
	}
	
	public void deleteItem(Long id)
	{
		itemRepository.deleteById(id);
	}
	
	//Return items that are at or below their reorder level
	public List<Item> getLowStockItems()
	{
		return itemRepository.findAll().stream().filter(i->i.getQuantity()<=i.getReorderLevel()).toList();
	}
	
	//Adjust Stock:+ve =stock in , -ve =stock out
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
	public List<Item> searchItems(String name)
	{
		return itemRepository.findByNameContainingIgnoreCase(name);
	}
}
