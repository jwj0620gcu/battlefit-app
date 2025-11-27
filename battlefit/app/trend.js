import { View, Text, Image, StyleSheet, ScrollView, TouchableOpacity } from "react-native";
import axios from "axios";
import { useEffect, useState } from "react";
import { API_URL } from "../constants/api";
import { getImageUrl } from "../constants/getImageUrl";

export default function TrendPage() {
    const [posts, setPosts] = useState([]);

    useEffect(() => {
        const loadTrending = async () => {
            try {
                const res = await axios.get(`${API_URL}/posts/trending`);
                setPosts(res.data);
            } catch (err) {
                console.log("❌ Trend fetch error:", err);
            }
        };

        loadTrending();
    }, []);

    return (
        <ScrollView style={styles.container}>
            <Text style={styles.title}>Hot Trend</Text>

            {posts.map(post => (
                <View key={post.id} style={styles.card}>
                    <Text style={styles.username}>{post.username}</Text>
                    <Text style={styles.likes}>{post.like_count} Likes</Text>

                    {post.image_url && (
                        <Image source={{ uri: getImageUrl(post.image_url) }} style={styles.postImg} />
                    )}

                    <Text style={styles.text}>{post.text}</Text>
                </View>
            ))}
        </ScrollView>
    );
}

const styles = StyleSheet.create({
    container: { padding: 20 },
    title: { fontSize: 22, fontWeight: "bold", marginBottom: 25 },
    card: {
        backgroundColor: "#fff",
        padding: 15,
        borderRadius: 12,
        marginBottom: 20,
        shadowOpacity: 0.1,
        shadowRadius: 4,
        shadowColor: "#000",
        shadowOffset: { width: 0, height: 2 },
        elevation: 3,
    },
    username: { fontSize: 16, fontWeight: "bold" },
    likes: { fontSize: 14, color: "#888", marginBottom: 10 },
    postImg: { width: "100%", height: 250, borderRadius: 10, marginBottom: 10 },
    text: { fontSize: 15 },
});
