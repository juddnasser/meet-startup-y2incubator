import { account, client, tablesDB } from './appwrite.js';
import { ID } from "appwrite";

async function SetupUserInDB(user) {
    try {
        const createdUser = await account.create(
            ID.unique(),
            user.email,
            user.password
        );
        console.log(createdUser);

        const response = await tablesDB.createRow({
            databaseId: 'main',
            tableId: 'user',
            rowId: ID.unique(),
            data: {
                age: user.age ?? null,
                description: user.description ?? "",
                role: user.role ?? "",
                name: user.name ?? "",
                pfp: user.pfp ?? 0
            }
        });

        console.log(response);
        return true;
    } catch (e) {
        console.error(e);
        return false;
    }
}

async function enterSession(user) {
    const result = await account.createEmailPasswordSession(
        user.email,
        user.password
    );
    console.log(result);
    return result;
}

async function verifyEmail() {
    try {
        // TODO: replace '' with the deep-link URL to redirect to after verification
        // NOTE: createEmailVerification(url) is deprecated in newer SDK versions.
        // Check your Appwrite SDK release notes for the updated signature.
        const response = await account.createEmailVerification('');
        console.log(response);
        return true;
    } catch (error) {
        console.error(error);
        return false;
    }
}


async function editUserInDB(user) {
    try {
        const response = await tablesDB.updateRow({
            databaseId: 'main',
            tableId: 'user',
            rowId: user.id,
            data: {
                age: user.age ?? null,
                jobdesc: user.jobdesc ?? "",
                role: user.role ?? "",
                name: user.name ?? "",
                pfp: user.pfp ?? 0
            }
        });
        console.log(response);
        return true;
    } catch (error) {
        console.error(error);
        return false;
    }
}


// Login still missing, Verification email missing, password reset missing - integrate with front-end during meeting tmrw

async function resetPassword(userID, newPassword) {

}

async function deleteUserFromDB(userID) {
    try {
        const response = await tablesDB.deleteRow({
            databaseId: 'main',
            tableId: 'user',
            rowId: userID
        });
        console.log(response);
        return true;
    } catch (error) {
        console.error(error);
        return false;
    }
}

export { SetupUserInDB, editUserInDB, enterSession };// Match users using age and gender & job description and role
// P2P Chats and Group P2P CHATS