import mongoose from "mongoose";
import User from ".././models/Users.js";
import { z } from "zod";

const { models } = mongoose;

export const getme = async (req, res) => {
  try {
    const user = req.user;
    res
      .status(200)
      .json({ status: true, message: "User fetched sucessfully", user: user });
  } catch (error) {
    console.error("Getme Error ", error.message);
    res
      .status(500)
      .json({ message: "Something went wrong while requesting the user info" });
  }
};

export const gettargetUser = async (req, res) => {
  try {
    const currentUserid = req.user.id;
    const targetuserId = req.params.targetuserId;

    if (!mongoose.isValidObjectId(targetuserId)) {
      return res
        .status(400)
        .json({ success: false, message: "Invalid user id" });
    }

    const currentUser = await User.findById(currentUserid).select("following");
    const targetUser = await User.findById(targetuserId).select(
      "-email -password",
    );

    if (!currentUser) {
      return res
        .status(401)
        .json({ success: false, message: "Current user not found" });
    }

    if (!targetUser) {
      return res.status(404).json({
        success: false,
        message: "The requested user dont exist",
      });
    }

    const isFollowing = currentUser.following.some(
      (id) => id.toString() === targetuserId,
    );
    const isTargetfollowing = targetUser.following.some(
      (id) => id.toString() === currentUserid,
    );

    res.status(200).json({
      success: true,
      message: "User found successfully",
      targetuser: targetUser,
      userfollowing: isFollowing,
      userfollower: isTargetfollowing,
    });
  } catch (error) {
    console.error("Error while get public user info", error.message);
    res.status(500).json({ success: false, message: "Internal Server Error" });
  }
};

export const toggleFollow = async (req, res) => {
  try {
    const userId = req.user.id;
    const targetuserId = req.params.targetuserId;

    if (!mongoose.isValidObjectId(targetuserId)) {
      return res
        .status(400)
        .json({ success: false, message: "Invalid user id" });
    }

    if (userId === targetuserId) {
      return res
        .status(405)
        .json({ success: false, message: "Cannot follow yourself" });
    }

    const userfollowing = await User.findById(userId).select("following");
    const targetfollowers = await User.findById(targetuserId).select(
      "followers"
    );

    if (!userfollowing || !targetfollowers) {
      return res
        .status(404)
        .json({ success: false, message: "User not found" });
    }

    const isfollowing = userfollowing.following.some(
      (id) => id.toString() === targetuserId
    );

    if (isfollowing) {
      userfollowing.following = userfollowing.following.filter(
        (id) => id.toString() !== targetuserId
      );
      targetfollowers.followers = targetfollowers.followers.filter(
        (id) => id.toString() !== userId
      );
      await userfollowing.save();
      await targetfollowers.save();

      return res.status(200).json({
        success: true,
        following: false,
        message: "unfollowed user successfully",
      });
    }

    userfollowing.following.push(targetuserId);
    targetfollowers.followers.push(userId);
    await userfollowing.save();
    await targetfollowers.save();

    res.status(200).json({
      success: true,
      following: true,
      message: "Followed the user successfully",
    });
  } catch (error) {
    console.error("Error while following or unfollowing user", error.message);
    res.status(500).json({ success: false, message: "Internal server error" });
  }
};

export const getfollowers = async (req, res) => {
  try {
    const id = req.params.userid;

    if (!mongoose.isValidObjectId(id)) {
      return res
        .status(400)
        .json({ success: false, message: "Invalid user id" });
    }

    const user = await User.findById(id).populate(
      "followers",
      "_id username name avtar"
    );

    if (!user) {
      return res
        .status(404)
        .json({ success: false, message: "User not found" });
    }

    res.status(200).json({
      success: true,
      message: "User found successfully",
      followers: user.followers,
    });
  } catch (error) {
    console.error("Error while getting followers", error.message);
    res.status(500).json({ success: false, message: "Internal server Error" });
  }
};

export const getfollowing = async (req, res) => {
  try {
    const id = req.params.userid;

    if (!mongoose.isValidObjectId(id)) {
      return res
        .status(400)
        .json({ success: false, message: "Invalid user id" });
    }

    const user = await User.findById(id).populate(
      "following",
      "_id name username avtar"
    );

    if (!user) {
      return res
        .status(404)
        .json({ success: false, message: "User not found" });
    }

    res.status(200).json({
      success: true,
      message:
        user.following.length === 0
          ? "No Following found"
          : "User found successfully",
      following: user.following,
    });
  } catch (error) {
    console.error("Error while getting following", error.message);
    res.status(500).json({ success: false, message: "Internal server Error" });
  }
};

