const BASE_URL = 'https://world.openfoodfacts.org';

export interface OFFProduct {
    product_name: string;
    brands?: string;
    image_thumb_url?: string;
    code: string;
    nutriments: {
        'energy-kcal_100g'?: number;
        proteins_100g?: number;
        carbohydrates_100g?: number;
        fat_100g?: number;
    };
}

export const searchInstant = async (query: string) => {
    try {
        const response = await fetch(`${BASE_URL}/cgi/search.pl?search_terms=${encodeURIComponent(query)}&search_simple=1&action=process&json=1&page_size=20`, {
            headers: {
                'User-Agent': 'FoodTrackerAgent - Web - 1.0'
            }
        });

        if (!response.ok) {
            throw new Error(`Open Food Facts API error: ${response.statusText}`);
        }

        const data = await response.json();

        // Normalize for the foodController expectations
        return {
            branded: (data.products || []).map((p: any) => ({
                nix_item_id: p.code,
                food_name: p.product_name || 'Unknown Product',
                brand_name: p.brands || '',
                nf_calories: p.nutriments?.['energy-kcal_100g'] || 0,
                photo: { thumb: p.image_thumb_url }
            })),
            common: [] // OFF is mostly branded/packaged goods
        };
    } catch (error) {
        console.error('Error fetching from Open Food Facts:', error);
        return { common: [], branded: [] };
    }
};

export const getNutrientsByCode = async (code: string) => {
    try {
        const response = await fetch(`${BASE_URL}/api/v0/product/${code}.json`, {
            headers: {
                'User-Agent': 'FoodTrackerAgent - Web - 1.0'
            }
        });

        if (!response.ok) {
            throw new Error(`Open Food Facts API error: ${response.statusText}`);
        }

        const data = await response.json();
        if (data.status === 0) return null;

        const p = data.product;
        return {
            food_name: p.product_name,
            nf_calories: p.nutriments?.['energy-kcal_100g'] || 0,
            nf_protein: p.nutriments?.proteins_100g || 0,
            nf_total_carbohydrate: p.nutriments?.carbohydrates_100g || 0,
            nf_total_fat: p.nutriments?.fat_100g || 0,
            photo: { thumb: p.image_thumb_url }
        };
    } catch (error) {
        console.error('Error fetching nutrients from Open Food Facts:', error);
        return null;
    }
};
