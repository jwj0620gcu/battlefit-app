import { Stack } from "expo-router";
import { useEffect, useState } from "react";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { ActivityIndicator } from "react-native";

export default function RootLayout() {
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const checkToken = async () => {
            await AsyncStorage.getItem("token");
            setLoading(false);
        };
        checkToken();
    }, []);

    if (loading) return <ActivityIndicator size="large" style={{ marginTop: 200 }} />;

    return (
        <Stack>

            {/* Home */}
            <Stack.Screen name="index" options={{ title: "BattleFit" }} />

            {/* Auth */}
            <Stack.Screen name="login" options={{ title: "로그인" }} />
            <Stack.Screen name="register" options={{ title: "회원가입" }} />

            {/* Posts */}
            <Stack.Screen name="create-post" options={{ title: "게시물 작성" }} />
            <Stack.Screen name="user-posts" options={{ title: "사용자 게시물" }} />

            {/* User Profile */}
            <Stack.Screen name="profile" options={{ title: "프로필" }} />
            <Stack.Screen name="EditPost" options={{ title: "프로필편집" }} />

            {/* Search Page */}
            <Stack.Screen name="search" options={{ title: "사용자 검색" }} />

            {/* Trend Page */}
            <Stack.Screen name="trend" options={{ title: "트렌드" }} />
        </Stack>
    );
}
