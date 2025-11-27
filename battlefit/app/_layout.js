import { Stack } from "expo-router";
import { useEffect, useState } from "react";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { ActivityIndicator } from "react-native";

export default function RootLayout() {
    const [loading, setLoading] = useState(true);
    const [loggedIn, setLoggedIn] = useState(false);

    useEffect(() => {
        const checkToken = async () => {
            const token = await AsyncStorage.getItem("token");
            setLoggedIn(!!token);
            setLoading(false);
        };
        checkToken();
    }, []);

    if (loading) return <ActivityIndicator size="large" style={{ marginTop: 200 }} />;

    return (
        <Stack>
            <Stack.Screen
                name="index"
                options={{ title: "BattleFit" }}
            />
            <Stack.Screen name="login" options={{ title: "로그인" }} />
            <Stack.Screen name="register" options={{ title: "회원가입" }} />
            <Stack.Screen name="create-post" options={{ title: "게시물 작성" }} />
            <Stack.Screen name="profile" options={{ title: "프로필" }} />
            <Stack.Screen name="EditPost" options={{title: "프로필편집"}} />
        </Stack>
    );
}
