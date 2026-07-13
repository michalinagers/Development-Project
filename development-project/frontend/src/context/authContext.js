import React, { createContext, useState, useEffect } from "react";

//creating context
export const AuthContext = createContext();

//component to provide auth context to its children
export const AuthProvider = ({ children }) => {
  //storing user state
  const [user, setUser] = useState(null);

  //load user from localStorage on component mount
  useEffect(() => {
    const storedUser = localStorage.getItem("user");
    if (storedUser) {
      setUser(JSON.parse(storedUser));
    }
  }, []);

  //login function, save user to state and localStorage
  const login = (userData) => {
    console.log("Login called with userData:", userData);
    setUser(userData);
    localStorage.setItem("user", JSON.stringify(userData));
  };

  //logout function, clear user from state and localStorage
  const logout = () => {
    setUser(null);
    localStorage.removeItem("user");
  };

  return (
    <AuthContext.Provider value={{ user, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
};
