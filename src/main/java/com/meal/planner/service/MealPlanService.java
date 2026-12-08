package com.meal.planner.service;

import com.meal.planner.dto.DayPlanDto;
import com.meal.planner.dto.MealPlanRequest;
import com.meal.planner.dto.MealPlanResponse;
import com.meal.planner.dto.ShopComparisonDto;
import com.meal.planner.entity.*;
import com.meal.planner.repository.DishRepository;
import com.meal.planner.repository.MealPlanRepository;
import com.meal.planner.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.*;

@Service
@RequiredArgsConstructor
public class MealPlanService {

    private static final String[] DAY_NAMES = {
            "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"
    };

    private final DishRepository dishRepository;
    private final UserRepository userRepository;
    private final MealPlanRepository mealPlanRepository;
    private final GroceryService groceryService;

    public MealPlanResponse generatePlan(MealPlanRequest req) {
        double budget = (req.getBudget() != null && req.getBudget() > 0) ? req.getBudget() : 3000.0;
        int days = (req.getDays() != null && req.getDays() > 0) ? Math.min(req.getDays(), 14) : 7;
        int people = (req.getPeople() != null && req.getPeople() > 0) ? req.getPeople() : 3;
        boolean includeSnacks = Boolean.TRUE.equals(req.getIncludeSnacks());

        List<Dish> allDishes = dishRepository.findAll();
        List<Dish> eligibleDishes = filterEligibleDishes(allDishes, req);

        List<String> mealTypes = includeSnacks
                ? List.of("BREAKFAST", "LUNCH", "SNACKS", "DINNER")
                : List.of("BREAKFAST", "LUNCH", "DINNER");

        Map<String, Double> ratios = includeSnacks
                ? Map.of("BREAKFAST", 0.20, "LUNCH", 0.36, "SNACKS", 0.10, "DINNER", 0.34)
                : Map.of("BREAKFAST", 0.22, "LUNCH", 0.40, "DINNER", 0.38);

        double dailyBudget = budget / days;
        Map<String, Long> lastUsedDishBySlot = new HashMap<>();

        List<DayPlanDto> dayPlans = new ArrayList<>();
        List<Dish> allSelectedDishes = new ArrayList<>();
        double totalEstimatedCost = 0.0;
        int totalCalories = 0;
        int totalProtein = 0;

        for (int d = 0; d < days; d++) {
            String dayLabel = DAY_NAMES[d % 7] + (days > 7 ? " (Week " + (d / 7 + 1) + ")" : "");
            List<DayPlanDto.MealSlotDto> slots = new ArrayList<>();
            double dayCost = 0.0;
            double carryForward = 0.0;

            for (String mealType : mealTypes) {
                List<Dish> slotPool = eligibleDishes.stream()
                        .filter(dish -> mealType.equalsIgnoreCase(dish.getMealType()))
                        .toList();

                if (slotPool.isEmpty()) continue;

                double slotBudget = dailyBudget * ratios.get(mealType) + carryForward;

                // 1. Prefer dishes fitting within slot budget
                List<Dish> affordable = slotPool.stream()
                        .filter(dish -> dish.getBaseCostPerPerson() * people <= slotBudget)
                        .toList();

                if (affordable.isEmpty()) {
                    affordable = slotPool.stream()
                            .sorted(Comparator.comparing(Dish::getBaseCostPerPerson))
                            .limit(2)
                            .toList();
                }

                // 2. Avoid back-to-back repeats
                Long lastDishId = lastUsedDishBySlot.get(mealType);
                List<Dish> varied = affordable.stream()
                        .filter(dish -> !dish.getId().equals(lastDishId))
                        .toList();
                if (varied.isEmpty()) varied = affordable;

                Dish chosen = varied.get(d % varied.size());
                lastUsedDishBySlot.put(mealType, chosen.getId());
                allSelectedDishes.add(chosen);

                double mealCost = Math.round(chosen.getBaseCostPerPerson() * people);
                carryForward = Math.max(0.0, slotBudget - mealCost);
                dayCost += mealCost;
                totalCalories += (chosen.getCalories() != null ? chosen.getCalories() : 0);
                totalProtein += (chosen.getProteinGrams() != null ? chosen.getProteinGrams() : 0);

                List<String> scaledIngredients = new ArrayList<>();
                if (chosen.getDishIngredients() != null) {
                    for (DishIngredient di : chosen.getDishIngredients()) {
                        if (di.getIngredient() == null) continue;
                        double totalQty = di.getQtyPerPerson() * people;
                        String unit = di.getIngredient().getUnit();
                        String formattedQty;
                        if ("g".equalsIgnoreCase(unit) && totalQty >= 1000) {
                            formattedQty = String.format("%.2f kg", totalQty / 1000.0).replace(".00", "");
                        } else if ("ml".equalsIgnoreCase(unit) && totalQty >= 1000) {
                            formattedQty = String.format("%.2f L", totalQty / 1000.0).replace(".00", "");
                        } else {
                            formattedQty = Math.round(totalQty) + " " + unit;
                        }
                        scaledIngredients.add(di.getIngredient().getName() + " — " + formattedQty);
                    }
                }
                String ytUrl = "https://www.youtube.com/results?search_query="
                        + java.net.URLEncoder.encode(chosen.getName() + " Indian recipe", java.nio.charset.StandardCharsets.UTF_8);

                slots.add(DayPlanDto.MealSlotDto.builder()
                        .mealType(mealType)
                        .dishId(chosen.getId())
                        .dishName(chosen.getName())
                        .diet(chosen.getDietType())
                        .calories(chosen.getCalories())
                        .protein(chosen.getProteinGrams())
                        .costForFamily(mealCost)
                        .youtubeUrl(ytUrl)
                        .ingredients(scaledIngredients)
                        .build());
            }

            totalEstimatedCost += dayCost;
            dayPlans.add(DayPlanDto.builder()
                    .dayNumber(d + 1)
                    .dayName(dayLabel)
                    .dayCost(dayCost)
                    .meals(slots)
                    .build());
        }

        // 3. Build Grocery List & Retail Shop Comparison
        GroceryService.GroceryResult groceryResult =
                groceryService.buildGroceryAndShopComparison(allSelectedDishes, people);

        List<ShopComparisonDto> shops = groceryResult.shopComparison();
        double cheapestTotal = shops.isEmpty() ? 0.0 : shops.get(0).getTotalCartCost();
        String cheapestShopName = shops.isEmpty() ? "-" : shops.get(0).getShopName();
        double maxTotal = shops.isEmpty() ? 0.0 : shops.get(shops.size() - 1).getTotalCartCost();

        MealPlanResponse.SummaryDto summary = MealPlanResponse.SummaryDto.builder()
                .targetBudget(budget)
                .estimatedMealCost(totalEstimatedCost)
                .groceryCheapestTotal(cheapestTotal)
                .cheapestShopName(cheapestShopName)
                .potentialShopSavings(Math.max(0.0, maxTotal - cheapestTotal))
                .avgDailyCalories(totalCalories / days)
                .avgDailyProtein(totalProtein / days)
                .build();

        return MealPlanResponse.builder()
                .request(req)
                .summary(summary)
                .days(dayPlans)
                .groceryList(groceryResult.groceryList())
                .shopComparison(shops)
                .build();
    }

    private List<Dish> filterEligibleDishes(List<Dish> allDishes, MealPlanRequest req) {
        String diet = req.getDiet() != null ? req.getDiet().toUpperCase() : "ALL";
        Set<String> allergies = new HashSet<>();
        if (req.getAllergies() != null) {
            req.getAllergies().forEach(a -> allergies.add(a.trim().toUpperCase()));
        }
        List<String> dislikes = new ArrayList<>();
        if (req.getDislikes() != null) {
            req.getDislikes().stream()
                    .map(s -> s.trim().toLowerCase())
                    .filter(s -> !s.isEmpty())
                    .forEach(dislikes::add);
        }

        return allDishes.stream().filter(dish -> {
            // Diet check
            if ("VEG".equals(diet) && !"VEG".equalsIgnoreCase(dish.getDietType())) {
                return false;
            }
            if ("EGGETARIAN".equals(diet) && "NON_VEG".equalsIgnoreCase(dish.getDietType())) {
                return false;
            }
            // Dislike check on dish name
            String lowerDishName = dish.getName().toLowerCase();
            for (String dislike : dislikes) {
                if (lowerDishName.contains(dislike)) return false;
            }
            // Allergen & Dislike check on ingredients
            if (dish.getDishIngredients() != null) {
                for (DishIngredient di : dish.getDishIngredients()) {
                    Ingredient ing = di.getIngredient();
                    if (ing.getAllergenTag() != null && allergies.contains(ing.getAllergenTag().toUpperCase())) {
                        return false;
                    }
                    String lowerIng = ing.getName().toLowerCase();
                    for (String dislike : dislikes) {
                        if (lowerIng.contains(dislike)) return false;
                    }
                }
            }
            return true;
        }).toList();
    }

    @Transactional
    public MealPlan generateAndSavePlan(MealPlanRequest req, String userEmail) {
        User user = userRepository.findByEmail(userEmail)
                .orElseThrow(() -> new RuntimeException("User not found"));

        MealPlanResponse generated = generatePlan(req);

        MealPlan plan = MealPlan.builder()
                .user(user)
                .budget(generated.getSummary().getTargetBudget())
                .days(req.getDays())
                .peopleCount(req.getPeople())
                .excludedTags(req.getAllergies() != null ? String.join(",", req.getAllergies()) : "")
                .totalCost(generated.getSummary().getEstimatedMealCost())
                .build();

        for (DayPlanDto day : generated.getDays()) {
            for (DayPlanDto.MealSlotDto slot : day.getMeals()) {
                Dish dishRef = dishRepository.getReferenceById(slot.getDishId());
                MealPlanItem item = MealPlanItem.builder()
                        .mealPlan(plan)
                        .dayNumber(day.getDayNumber())
                        .mealType(slot.getMealType())
                        .dish(dishRef)
                        .calculatedCost(slot.getCostForFamily())
                        .build();
                plan.getItems().add(item);
            }
        }
        return mealPlanRepository.save(plan);
    }

    public List<MealPlan> getUserMealPlans(String userEmail) {
        User user = userRepository.findByEmail(userEmail)
                .orElseThrow(() -> new RuntimeException("User not found"));
        return mealPlanRepository.findByUserOrderByCreatedAtDesc(user);
    }

    @Transactional
    public void deleteUserPlan(Long planId, String userEmail) {
        MealPlan plan = mealPlanRepository.findById(planId)
                .orElseThrow(() -> new RuntimeException("Meal plan not found"));
        if (!plan.getUser().getEmail().equals(userEmail)) {
            throw new RuntimeException("Unauthorized to delete this plan");
        }
        mealPlanRepository.delete(plan);
    }
}