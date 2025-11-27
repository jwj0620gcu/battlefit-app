import {
    View,
    Text,
    ScrollView,
    Image,
    StyleSheet,
    ActivityIndicator,
} from "react-native";
import { useLocalSearchParams } from "expo-router";
import { useEffect, useState } from "react";
import axios from "axios";
import { API_URL } from "../constants/api";
import { getImageUrl } from "../constants/getImageUrl";

export default function UserPosts() {
    const { userId } = useLocalSearchParams();
    const [userInfo, setUserInfo] = useState(null);
    const [posts, setPosts] = useState([]);
    const [loading, setLoading] = useState(true);

    console.log("🔥 SearchParams userId:", userId);

    useEffect(() => {
        const fetchData = async () => {
            try {
                const id = Number(userId); // ← 문자열 대비

                // -----------------------------
                // 🔥 사용자 정보 가져오기
                // -----------------------------
                const userRes = await axios.get(`${API_URL}/users/${id}`);
                setUserInfo(userRes.data);

                // -----------------------------
                // 🔥 사용자 게시글 가져오기
                // -----------------------------
                const postRes = await axios.get(`${API_URL}/posts/user/${id}`);
                setPosts(postRes.data);
            } catch (err) {
                console.log("❌ 유저 게시글 또는 프로필 fetch 실패:", err);
            } finally {
                setLoading(false);
            }
        };

        fetchData();
    }, [userId]); // ← userId 변경 감지

    if (loading) {
        return (
            <View style={styles.center}>
                <ActivityIndicator size="large" color="#555" />
            </View>
        );
    }

    return (
        <ScrollView style={styles.container}>
            {/* ----------- 사용자 프로필 영역 ----------- */}
            {userInfo && (
                <View style={styles.profileContainer}>
                    <Image
                        source={{
                            uri: getImageUrl(userInfo.profile_img),
                        }}
                        style={styles.profileImage}
                    />

                    <Text style={styles.username}>{userInfo.username}</Text>

                    {userInfo.description ? (
                        <Text style={styles.description}>{userInfo.description}</Text>
                    ) : (
                        <Text style={styles.descriptionNone}>자기소개가 없습니다.</Text>
                    )}
                </View>
            )}

            <View style={styles.divider} />

            {/* ----------- 게시글 리스트 ----------- */}
            <Text style={styles.sectionTitle}>게시글</Text>

            {posts.length === 0 ? (
                <Text style={styles.noPosts}>작성한 게시글이 없습니다.</Text>
            ) : (
                posts.map((post) => (
                    <View key={post.id} style={styles.postCard}>
                        <Text style={styles.postDate}>
                            {new Date(post.created_at).toLocaleString()}
                        </Text>

                        <Text style={styles.postText}>{post.text}</Text>

                        {/* 게시글 이미지 */}
                        {post.image_url && (
                            <Image
                                source={{ uri: getImageUrl(post.image_url) }}
                                style={styles.postImg}
                            />
                        )}
                    </View>
                ))
            )}
        </ScrollView>
    );
}

const styles = StyleSheet.create({
    container: {
        backgroundColor: "#F7F6F2",
        flex: 1,
    },

    center: {
        flex: 1,
        justifyContent: "center",
        alignItems: "center",
    },

    profileContainer: {
        alignItems: "center",
        paddingVertical: 25,
        backgroundColor: "#fff",
        marginBottom: 10,
    },

    profileImage: {
        width: 90,
        height: 90,
        borderRadius: 45,
        borderWidth: 2,
        borderColor: "#ddd",
        marginBottom: 10,
    },

    username: {
        fontSize: 22,
        fontWeight: "700",
    },

    description: {
        fontSize: 14,
        color: "#555",
        marginTop: 6,
    },

    descriptionNone: {
        fontSize: 14,
        color: "#aaa",
        marginTop: 6,
        fontStyle: "italic",
    },

    divider: {
        height: 10,
        backgroundColor: "transparent",
    },

    sectionTitle: {
        fontSize: 20,
        fontWeight: "bold",
        marginLeft: 20,
        marginBottom: 15,
    },

    noPosts: {
        textAlign: "center",
        color: "#999",
        fontSize: 15,
        paddingVertical: 30,
    },

    postCard: {
        backgroundColor: "#fff",
        marginHorizontal: 20,
        marginBottom: 15,
        borderRadius: 12,
        padding: 15,
    },

    postDate: {
        fontSize: 12,
        color: "#777",
        marginBottom: 5,
    },

    postText: {
        fontSize: 16,
        marginBottom: 10,
    },

    postImg: {
        width: "100%",
        height: 230,
        borderRadius: 10,
        marginTop: 5,
    },
});
