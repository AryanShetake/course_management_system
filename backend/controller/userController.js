const userModel=require("../models/userModels");
const bcrypt=require("bcryptjs");
const addUser = async (req, res) => {
    try {
        const {
            name,
            email,
            password,
            phone,
            designation,
            role,
            status
        } = req.body;

        if (!name || !email || !password) {
            return res.status(400).json({
                message: "Name, email and password are required"
            });
        }

        // Hash the password
        const hashedPassword = await bcrypt.hash(password, 10);

        const result = await userModel.addUser({
            name,
            email,
            password: hashedPassword,
            phone: phone ?? null,
            designation: designation ?? null,
            role: role ?? "Staff",
            status: status ?? "Active"
        });

        return res.status(201).json({
            message: "User created successfully",
            user_id: result.insertId
        });

    } catch (error) {
        if (error.code === "ER_DUP_ENTRY") {
            return res.status(409).json({
                message: "Email already exists"
            });
        }

        console.error(error);
        return res.status(500).json({
            message: "Internal server error"
        });
    }
};


//Get ALL users
const getAllUsers= async (req,res) => {
     try {
        const users = await userModel.getAllUsers();

        return res.status(200).json(users);

    } catch (error) {
        console.error(error);
        return res.status(500).json({
            message: "Internal server error"
        });
    }
    
};

//Get User by Id 
const getUserById = async (req,res) => {
    try{
        const id=req.params.id;
  
        const user = await userModel.getUserById(id);

        if(!user){
           return res.status(404).json({
                message: "User not found"
            });
        }

        return res.status(200).json(user);

    }
    catch(error){
         console.error(error);
        return res.status(500).json({
            message: "Internal server error"
        });
    }  
};

//Update user
const updateUser = async (req,res) => {
   try{
     const id = req.params.id;

     const existing= await userModel.getUserById(id);

     if(!existing){
        return res.status(404).json({
            message: "User not found"
        });
      }

      const user = {
        name: req.body.name ?? existing.name,
        email:req.body.email ?? existing.email,
        phone:req.body.phone ?? existing.phone,
        designation:req.body.designation ?? existing.designation,
        role:req.body.role ?? existing.role,
        status:req.body.status ?? existing.status
      };

      await userModel.updateUser(id,user);

      return res.status(200).json({
        message: "User updated successfully"
      });
   }
   catch(error){
    if (error.code === "ER_DUP_ENTRY") {
            return res.status(409).json({
                message: "Email already exists"
            });
        }

        console.error(error);
        return res.status(500).json({
            message: "Internal server error"
        });
   }  
};

//Update status
const updateStatus = async (req,res) => {
    try{
        const id = req.params.id;
         const { status } = req.body;

        if (!["Active", "Inactive"].includes(status)) {
            return res.status(400).json({
                message: "Invalid status"
            });
        }

        const user = await userModel.getUserById(id);
        if (!user) {
            return res.status(404).json({
                message: "User not found"
        });
        }

         await userModel.updateStatus(id, status);

         return res.status(200).json({
            message: "Status updated successfully"
        });
    }
    catch(error){
        console.error(error);
        return res.status(500).json({
            message: "Internal server error"
        });
    }
};

//Delete User
const deleteUser = async (req, res) => {
    try {
        const id = req.params.id;

        const result = await userModel.deleteUser(id);

        if (result.affectedRows === 0) {
            return res.status(404).json({
                message: "User not found"
            });
        }

        return res.status(200).json({
            message: "User deleted successfully"
        });

    } catch (error) {
        if (error.code === "ER_ROW_IS_REFERENCED_2") {
            return res.status(400).json({
                message: "User has linked records. Change status to Inactive instead."
            });
        }

        console.error(error);

        return res.status(500).json({
            message: "Internal server error"
        });
    }
};


module.exports = {
    addUser,
    getAllUsers,
    getUserById,
    updateUser,
    updateStatus,
    deleteUser
};