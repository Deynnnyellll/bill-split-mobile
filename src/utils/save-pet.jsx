import AsyncStorage from "@react-native-async-storage/async-storage";

export async function savePet(pet) {
    try {
        await AsyncStorage.setItem("pet123", pet);

        console.log("[save-pet] Successfully saved");
    }
    catch(e) {
        console.error("[save-pet] Failed to save data", e);
    }
}

export async function getPet() {
    try {
        const value = await AsyncStorage.getItem("pet123");

        if(value) {
            console.log("Successfully reloaded the pet: ", value);

            return value;
        }
    }
    catch(e) {
        console.error("[save-pet] Error in loading the data");
    }
}