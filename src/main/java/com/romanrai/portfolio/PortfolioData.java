package com.romanrai.portfolio;

import java.util.ArrayList;
import java.util.List;

public class PortfolioData {
    public int schemaVersion;
    public Profile profile = new Profile();
    public List<Dish> dishes = new ArrayList<>();
    public String signatureDishId;
    public String compositionDishId;
    public boolean dishesManaged;
    public boolean staticDishesSeeded;
    public List<Experience> experience = new ArrayList<>();
    public boolean experienceManaged;

    public static class Profile {
        public String name = "Roman Rai";
        public String role = "Chef de Partie";
        public String headline = "COOKING WITH PURPOSE";
        public String about = "Chef de Partie with progressive culinary experience since 2021 across casual dining, fine dining and Japanese-Nikkei restaurant environments. Skilled in sushi preparation, American breakfast cuisine, kitchen section management and high-volume service. Experienced in coordinating kitchen teams, supporting menu development, maintaining food quality and managing ingredient usage. Committed to consistent food presentation, efficient kitchen operations and high standards of food safety and hygiene.";
        public String email = "theromanrai@gmail.com";
        public String phone = "0568493578";
        public String location = "Burjuman, Dubai, UAE";
        public String availability = "Open to meaningful opportunities for culinary growth and collaboration.";
        public String referenceNote = "Professional references available upon request.";
        public String portrait = "/images/me.png";
        public String resumeUrl = "";
        public String[] skills = {"Japanese & Nikkei Cuisine", "Sushi Preparation", "American Breakfast", "Fine-Dining Presentation", "Mise en Place", "Food Preparation", "Section Management", "High-Volume Service", "Stock Rotation", "Inventory Coordination", "Portion Control", "Food Waste Management", "Food Safety & Hygiene", "Team Coordination", "Station Supervision", "Menu Development Support", "Service Planning", "Kitchen Communication"};
        public String[] education = {
            "Intermediate School | Buddha Smriti Education Foundation | 2018 | 3.65 CGPA",
            "High School Diploma | Devi Secondary School | 2018–2020 | 3.21 CGPA"
        };
        public String[] languages = {"English", "Hindi"};
    }

    public static class Dish {
        public String id;
        public String title;
        public String cuisine;
        public String description;
        public String image;
        public String imageFit = "cover";
        public String sauce;
        public String protein;
        public String herbs;
        public String garnish;
        public String texture;
    }

    public static class Experience {
        public String id;
        public String venue;
        public String role;
        public String location;
        public String dates;
        public String details;
    }
}
