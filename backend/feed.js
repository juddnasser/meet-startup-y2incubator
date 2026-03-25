import { tablesDB } from './appwrite.js';
import { ID } from 'appwrite';

async function createPost(post, userId) {
    try {
        const response = await tablesDB.createRow({
            databaseId: 'main',
            tableId: 'posts',
            rowId: ID.unique(),
            data: {
                title: post.title,
                content: post.content,
                authorId: userId,
            },
        });

        console.log('Post created:', response);
        return response; // return real data
    } catch (error) {
        console.error('Create post error:', error);
        return null;
    }
}

async function deletePost(postID) {
    try {
        const response = await tablesDB.deleteRow({
            databaseId: 'main',
            tableId: 'posts',
            rowId: postID,
        });

        console.log('Post deleted:', response);
        return true;
    } catch (error) {
        console.error('Delete post error:', error);
        return false;
    }
}

async function getCompatability(user1, user2) {
    try {
        const [user1Data, user2Data] = await Promise.all([
            tablesDB.getRow({ databaseId: 'main', tableId: 'users', rowId: user1 }),
            tablesDB.getRow({ databaseId: 'main', tableId: 'users', rowId: user2 }),
        ]);

        const user1Interests = user1Data.data.supportTypes ?? [];
        const user2Interests = user2Data.data.supportTypes ?? [];

        if (user1Interests.length === 0) return 0;

        const shared = user2Interests.filter(interest => user1Interests.includes(interest));
        return shared.length / user1Interests.length;
    } catch (error) {
        console.error('getCompatability error:', error);
        return 0;
    }
}

async function getMostCompatableUsers(userId) {
    try {
        const allUsersData = await tablesDB.listRows({
            databaseId: 'main',
            tableId: 'users',
        });

        const compatabilities = {};
        const users = allUsersData.documents ?? [];

        await Promise.all(
            users.map(async (user) => {
                compatabilities[user.$id] = await getCompatability(userId, user.$id);
            })
        );

        return compatabilities;
    } catch (error) {
        console.error('getMostCompatableUsers error:', error);
        return {};
    }
}

export { createPost, deletePost, getCompatability, getMostCompatableUsers };

