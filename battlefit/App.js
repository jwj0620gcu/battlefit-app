import React, { useEffect } from "react";
import { NavigationContainer } from "@react-navigation/native";
import { createBottomTabNavigator } from "@react-navigation/bottom-tabs";
import HomeScreen from "./screens/HomeScreen";
import CreatePostScreen from "./screens/CreatePostScreen";
import { Ionicons } from "@expo/vector-icons";
import AsyncStorage from "@react-native-async-storage/async-storage";

const Tab = createBottomTabNavigator();

export default function App() {
    // ⭐ 여기에 추가!
    useEffect(() => {
        AsyncStorage.clear().then(() => {
            console.log("AsyncStorage cleared!");
        });
    }, []);

    return (
        <NavigationContainer>
            <Tab.Navigator
                screenOptions={({ route }) => ({
                    headerShown: false,
                    tabBarIcon: ({ color }) => {
                        let iconName;

                        if (route.name === "Home") {
                            iconName = "home-outline";
                        } else if (route.name === "Create") {
                            iconName = "add-circle-outline";
                        }

                        return <Ionicons name={iconName} size={26} color={color} />;
                    },
                    tabBarActiveTintColor: "#2563EB",
                    tabBarInactiveTintColor: "gray",
                })}
            >
                <Tab.Screen name="Home" component={HomeScreen} />
                <Tab.Screen name="Create" component={CreatePostScreen} />
            </Tab.Navigator>
        </NavigationContainer>
    );
}
