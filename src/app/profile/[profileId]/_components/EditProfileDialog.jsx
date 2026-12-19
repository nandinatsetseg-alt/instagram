 "use client"
 import { Button } from "@/components/ui/button"
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogHeader,
    DialogTitle,
    DialogTrigger,
    } from "@/components/ui/dialog"
import { Input } from "@/components/ui/input"
import { toast } from "@/components/ui/toast"
import { supabaseClient } from "@/supabase"
import { useState } from "react"
const supabase = supabaseClient
    export const EditProfileDialog = ({isOpen, handleDialog, username, bio, currentUserId}) => {
        const [userInfo, setUserInfo] = useState({
            username: username,
            bio: bio
        })
        const handleUserInfo = (e) => {
            if(e.target.name === 'username') {
                setUserInfo({...userInfo, username: e.target.value})
            } else {
                setUserInfo({...userInfo, bio: e.target.value})
            }
        }
        const updateUserProfile = async () => {
            const response = await supabase.from("profile").update({
                username: userInfo.username,
                bio: userInfo.bio ,
            }).eq("id", currentUserId)
            if(response.error) {
                toast.add({
        type: "Error",
        description: "Failed try again",
      });
            } else {
                handleDialog()
                toast.add({
        type: "success",
        description: "Edited Profile",
      });
            }
        }
        return(
            <Dialog open={isOpen} >
    <DialogTrigger>Open</DialogTrigger>
    <DialogContent>
        <DialogHeader>
        <DialogTitle>Are you absolutely sure?</DialogTitle>
        <Input value={userInfo.username} onChange ={(e) => handleUserInfo(e)} name='username'/>
        <Input value={userInfo.bio} onChange ={(e) => handleUserInfo(e)} name='bio'/>
        </DialogHeader>
        <Button onClick={handleDialog}>Cancel</Button>
        <Button onClick={updateUserProfile}>Save</Button>

    </DialogContent>
    </Dialog>
        )}