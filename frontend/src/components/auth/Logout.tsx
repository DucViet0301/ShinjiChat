import { useAuthStore } from '@/stores/useAuthStore'
import { Button } from '@base-ui/react/button'
import React from 'react'
import { useNavigate } from 'react-router';

const Logout = () => {
  const { signOut} = useAuthStore();
  const navigation = useNavigate();
  const handleLogOut = async () => {
    try {
      await signOut();
      navigation('/signin')
    } catch (error) {
      console.error(error)
    }
  }
  return (
    <Button onClick={handleLogOut}> Logout</Button>
  )
}

export default Logout