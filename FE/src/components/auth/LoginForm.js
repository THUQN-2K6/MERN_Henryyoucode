import Button from "react-bootstrap/Button";
import Form from "react-bootstrap/Form";
import InputGroup from "react-bootstrap/InputGroup";
import { FaEye, FaEyeSlash } from "react-icons/fa";
import { Link } from "react-router-dom";
import { useContext, useState } from "react";
import { AuthContext } from "../../contexts/AuthContext";
import AlertMessage from "../layout/AlertMessage";

const LoginForm = () => {
  // Context
  const { loginUser, verifyOtp } = useContext(AuthContext);
  //local state
  const [loginForm, setLoginForm] = useState({
    username: "",
    password: "",
  });
  const [alert, setAlert] = useState(null);
  const [showOtp, setShowOtp] = useState(false);
  const [otp, setOtp] = useState("");
  const [registeredEmail, setRegisteredEmail] = useState("");
  // State dùng để ẩn/hiện mật khẩu
  const [showPassword, setShowPassword] = useState(false);

  const { username, password } = loginForm;
  const onChangeLoginForm = (event) =>
    setLoginForm({ ...loginForm, [event.target.name]: event.target.value });

  const login = async (event) => {
    event.preventDefault();

    try {
      const loginData = await loginUser(loginForm);
      if (!loginData.success) {
        setAlert({ type: "danger", message: loginData.message });
        setTimeout(() => setAlert(null), 5000);
      } else {
        setRegisteredEmail(loginData.email);
        setShowOtp(true);
        setAlert({ type: "success", message: loginData.message });
        setTimeout(() => setAlert(null), 5000);
      }
    } catch (error) {
      console.log(error);
    }
  };

  const verify = async (event) => {
    event.preventDefault();
    try {
      const verifyData = await verifyOtp(registeredEmail, otp);
      if (!verifyData.success) {
        setAlert({ type: "danger", message: verifyData.message });
        setTimeout(() => setAlert(null), 5000);
      }
    } catch (error) {
      console.log(error);
    }
  };
  return (
    <>
      {showOtp ? (
        <Form className="my-4" onSubmit={verify}>
          <AlertMessage info={alert} />
          <Form.Group className="mb-3">
            <Form.Control
              type="text"
              placeholder="Enter OTP"
              name="otp"
              required
              value={otp}
              onChange={(e) => setOtp(e.target.value)}
            />
          </Form.Group>
          <Button variant="success" type="submit" className="mt-2">
            Verify OTP
          </Button>
        </Form>
      ) : (
        <Form className="my-4" onSubmit={login}>
          <AlertMessage info={alert} />
          <Form.Group className="mb-3">
            <Form.Control
              type="text"
              placeholder="username"
              name="username"
              required
              value={username}
              onChange={onChangeLoginForm}
            />
          </Form.Group>
          {/* Ô nhập Mật khẩu có nút ẩn/hiện (con mắt) */}
          <Form.Group className="mb-3">
            <InputGroup>
              <Form.Control
                type={showPassword ? "text" : "password"}
                placeholder="password"
                name="password"
                required
                value={password}
                onChange={onChangeLoginForm}
              />
              <InputGroup.Text
                onClick={() => setShowPassword(!showPassword)}
                style={{ cursor: "pointer" }}
              >
                {showPassword ? <FaEyeSlash /> : <FaEye />}
              </InputGroup.Text>
            </InputGroup>
          </Form.Group>
          <Button variant="success" type="submit" className="mt-2">
            Login
          </Button>
        </Form>
      )}
      <p>
        Don't have an account?
        <Link to="/register">
          <Button variant="info" size="sm" className="ml-2">
            Register
          </Button>
        </Link>
      </p>
    </>
  );
};

export default LoginForm;
