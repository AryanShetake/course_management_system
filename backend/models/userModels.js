const db = require("../config/db");

//create user
const createUser=async (user) =>{
    const sql=`INSERT INTO users (name, email, password, phone, designation, role, status)
                VALUES (?, ?, ?, ?, ?, ?, ?)`
    
        const [result]=await db.execute(sql,[
        user.name,
        user.email,
        user.password,
        user.phone,
        user.designation,
        user.role,
        user.status]);

        return result;
};

// Get All Users

const getAllUsers= async()=>{
    const sql=`SELECT user_id, name, email, phone,
       designation, role, status FROM users`;

    const [rows]=await db.execute(sql);
    return rows[0];
}

//Get user by Id

const getUSerById= async (id) => {
    const sql=`SELECT user_id, name, email, phone,
       designation, role, status FROM users WHERE user_id=?`;
    const [rows]= await db.execute(sql,[id]);

    return rows[0];

}

// Update User

const updateUser = async (id,user) => {
    const sql=`UPDATE users SET  name = ?, email = ?, phone = ?,
                 designation = ?, role = ?, status = ? WHERE user_id=?`;
    
    const [result]= await db.execute(sql, [
        user.name,
        user.email,
        user.phone,
        user.designation,
        user.role,
        user.status,
        id]);
        
        return result;
}

//Update user status

const updateStatus = async (id,status) => {
    const sql=`UPDATE users SET status = ? WHERE user_id=?`;

    const [result]= await db.execute(sql,[status,id]);

    return result;
}

//Delete User

const deleteUser = async (id) => {
    const sql=`DELETE FROM users WHERE user_id=?`;
    
    const [result]= await db.execute(sql,[id]);

    return result;
}

module.exports = {
    createUser,
    getAllUsers,
    getUserById,
    updateUser,
    updateStatus,
    deleteUser
};
