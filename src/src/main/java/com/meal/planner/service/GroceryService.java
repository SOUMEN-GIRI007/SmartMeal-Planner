package com.meal.planner.service;

import com.meal.planner.dto.GroceryItemDto;
import com.meal.planner.dto.ShopComparisonDto;
import com.meal.planner.entity.Dish;
import com.meal.planner.entity.DishIngredient;
import com.meal.planner.entity.Ingredient;
import com.meal.planner.entity.RetailShop;
import com.meal.planner.entity.ShopInventory;
import com.meal.planner.repository.RetailShopRepository;
import com.meal.planner.repository.ShopInventoryRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.util.*;

@Service
@RequiredArgsConstructor
public class GroceryService {

    private final RetailShopRepository retailShopRepository;
    private final ShopInventoryRepository shopInventoryRepository;

    public record GroceryResult(
            List<GroceryItemDto> groceryList,
            List<ShopComparisonDto> shopComparison
    ) {}

    public GroceryResult buildGroceryAndShopComparison(List<Dish> selectedDishes, int peopleCount) {
        // 1. Aggregate total quantity per Ingredient across all selected meals
        Map<Long, Ingredient> ingredientMap = new HashMap<>();
        Map<Long, Double> totalQtyMap = new HashMap<>();

        for (Dish dish : selectedDishes) {
            if (dish.getDishIngredients() == null) continue;
            for (DishIngredient di : dish.getDishIngredients()) {
                Ingredient ing = di.getIngredient();
                ingredientMap.putIfAbsent(ing.getId(), ing);
                totalQtyMap.merge(ing.getId(), di.getQtyPerPerson() * peopleCount, Double::sum);
            }
        }

        // 2. Load all shops and in-stock inventory
        List<RetailShop> shops = retailShopRepository.findAll();
        List<ShopInventory> inventoryList = shopInventoryRepository.findByInStockTrue();

        // Map: ingredientId -> (shopId -> pricePerUnit)
        Map<Long, Map<Long, Double>> priceLookup = new HashMap<>();
        for (ShopInventory inv : inventoryList) {
            priceLookup
                    .computeIfAbsent(inv.getIngredient().getId(), k -> new HashMap<>())
                    .put(inv.getShop().getId(), inv.getPricePerUnit());
        }

        // 3. Calculate per-shop cart totals & cheapest shop per ingredient
        Map<Long, Double> shopCartTotals = new HashMap<>();
        Map<Long, Integer> shopItemCounts = new HashMap<>();
        for (RetailShop shop : shops) {
            shopCartTotals.put(shop.getId(), 0.0);
            shopItemCounts.put(shop.getId(), 0);
        }

        List<GroceryItemDto> groceryItems = new ArrayList<>();

        for (Map.Entry<Long, Double> entry : totalQtyMap.entrySet()) {
            Long ingId = entry.getKey();
            double qty = Math.round(entry.getValue() * 100.0) / 100.0;
            Ingredient ing = ingredientMap.get(ingId);

            Map<String, Double> shopPrices = new LinkedHashMap<>();
            String bestShopName = "Local Market";
            double bestPrice = Double.MAX_VALUE;

            Map<Long, Double> ingShopRates = priceLookup.getOrDefault(ingId, Collections.emptyMap());

            for (RetailShop shop : shops) {
                Double unitRate = ingShopRates.get(shop.getId());
                if (unitRate != null) {
                    double itemCost = Math.max(5.0, Math.round(qty * unitRate));
                    shopPrices.put(shop.getShopName(), itemCost);
                    shopCartTotals.merge(shop.getId(), itemCost, Double::sum);
                    shopItemCounts.merge(shop.getId(), 1, Integer::sum);

                    if (itemCost < bestPrice) {
                        bestPrice = itemCost;
                        bestShopName = shop.getShopName();
                    }
                }
            }

            if (bestPrice == Double.MAX_VALUE) {
                bestPrice = 0.0;
            }

            groceryItems.add(GroceryItemDto.builder()
                    .ingredientId(ingId)
                    .name(ing.getName())
                    .totalQty(qty)
                    .unit(ing.getUnit())
                    .bestShop(bestShopName)
                    .bestPrice(bestPrice)
                    .shopPrices(shopPrices)
                    .build());
        }

        // Sort grocery list by highest price first
        groceryItems.sort(Comparator.comparing(GroceryItemDto::getBestPrice).reversed());

        // 4. Build sorted Shop Comparison list (cheapest cart first)
        List<ShopComparisonDto> shopComparisons = new ArrayList<>();
        for (RetailShop shop : shops) {
            shopComparisons.add(ShopComparisonDto.builder()
                    .shopId(shop.getId())
                    .shopName(shop.getShopName())
                    .location(shop.getLocation())
                    .totalCartCost(Math.round(shopCartTotals.get(shop.getId()) * 100.0) / 100.0)
                    .itemsAvailable(shopItemCounts.get(shop.getId()))
                    .build());
        }
        shopComparisons.sort(Comparator.comparing(ShopComparisonDto::getTotalCartCost));

        return new GroceryResult(groceryItems, shopComparisons);
    }
}