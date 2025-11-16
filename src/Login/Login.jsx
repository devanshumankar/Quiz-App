import { createUserWithEmailAndPassword, onAuthStateChanged, signInWithEmailAndPassword, signOut } from "firebase/auth";
import React, { useEffect, useState } from "react";
import { auth, db } from "../firebase/firebase";
import { setDoc, doc, getDoc } from "firebase/firestore";
import { useNavigate } from "react-router-dom";

const Login = () => {
    const [userName, setUserName] = useState("");
    const [email, setEmail] = useState("");
    const [phone, setPhone] = useState("");
    const [password, setPassword] = useState("");

    const [loginEmail, setLoginEmail] = useState("");
    const [loginPassword, setLoginPassword] = useState("");

    const [errorLogin, setErrorLogin] = useState("");
    const [errorSignUp, setErrorSignUp] = useState("");

    const navigate = useNavigate();

    const handleLogin = async (e) => {
        e.preventDefault();
        setErrorLogin("")
        if (!loginEmail) return setErrorLogin("Please enter an email");
        if (!loginPassword) return setErrorLogin("Please enter a  password")
        try {
            const userCred = await signInWithEmailAndPassword(auth, loginEmail.trim(), loginPassword.trim());
            const userUid = userCred.user.uid;

            const userRef = doc(db, "users", userUid);
            const userSnap = await getDoc(userRef);

            if (!userSnap.exists()) {
                await signOut(auth);
                return setErrorLogin("User data not found. Contact support.");
            }

            const userData = userSnap.data();

            if (!userData.isVerified) {
                await signOut(auth);
                return setErrorLogin("Please wait for admin approval.");
            }

            if (userData.role === "admin") navigate("/admin");
            else if (userData.role === "user") navigate("/user");

            setLoginEmail("");
            setLoginPassword("");
            setErrorLogin("");

        }
        catch (err) {
            if (err.code == "auth/invalid-email") {
                setErrorLogin("Invalid email")
            } else if (err.code == "auth/user-not-found") {
                setErrorLogin("No user exists with this email")
            } else if (err.code == "auth/wrong-password") {
                setErrorLogin("Password is incorrect")
            }
            else if (err.code == "auth/invalid-credential") {
                setErrorLogin("Combination of email/password is wrong")
            } else {
                setErrorLogin("Please try again later")
            }
        }

    }
    const handleSignUp = async (e) => {
        e.preventDefault();
        setErrorSignUp("")
        if (!userName) return setErrorSignUp('Please enter a username');
        if (!email) return setErrorSignUp('Please enter an email');
        if (!phone) return setErrorSignUp('Please enter a phone number');
        if (!password) return setErrorSignUp('Please enter a password');
        if (!/^\d{10}$/.test(phone.trim())) return setErrorSignUp("Phone number must be 10 digits");

        try {
            const userCred = await createUserWithEmailAndPassword(auth, email.trim(), password.trim());
            const userUid = userCred.user.uid;

            await setDoc(doc(db, "users", userUid), {
                userName,
                email,
                phone,
                role: "pending",
                isVerified: false
            })

            setErrorSignUp("Thank You For Registering Please Login")
            setPassword("");
            setEmail("");
            setUserName("");
            setPhone("")
        }
        catch (err) {
            if (err.code == "auth/email-already-in-use") {
                setErrorSignUp("Email is already registered")
            }
            else if (err.code == "auth/invalid-email") {
                setErrorSignUp("Email format is invalid")
            }
            else if (err.code == "auth/missing-password") {
                setErrorSignUp("Password field was empty")
            }
            else if (err.code == "auth/weak-password") {
                setErrorSignUp("Password must be at least 6 characters");
            } else {
                setErrorSignUp("Please try again later")
            }
        }

    }
    return (
        <div className="main">
            <input type="checkbox" id="chk" aria-hidden="true" />

            {/* SIGNUP SECTION */}
            <div className="signup">
                <form onSubmit={handleSignUp}>
                    <label htmlFor="chk" aria-hidden="true">Sign up</label>

                    <input
                        type="text"
                        placeholder="User name"
                        value={userName}
                        onChange={(e) => setUserName(e.target.value)}
                    />
                    <input
                        type="email"
                        placeholder="Email"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                    />
                    <input
                        type="text"
                        placeholder="Phone"
                        value={phone}
                        onChange={(e) => setPhone(e.target.value)}
                    />
                    <input
                        type="password"
                        placeholder="Password"
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                    />
                    <div className="error-box">{errorSignUp}</div>

                    <button type="submit">Sign up</button>
                </form>
            </div>

            {/* LOGIN SECTION */}
            <div className="login">
                <form onSubmit={handleLogin}>
                    <label htmlFor="chk" aria-hidden="true">Login</label>

                    <input
                        type="email"
                        placeholder="Email"
                        value={loginEmail}
                        onChange={(e) => setLoginEmail(e.target.value)}
                    />
                    <input
                        type="password"
                        placeholder="Password"
                        value={loginPassword}
                        onChange={(e) => setLoginPassword(e.target.value)}

                    />
                    <div className="error-box">{errorLogin}</div>

                    <button type="submit">Login</button>
                </form>
            </div>
        </div>
    );
};

export default Login;
