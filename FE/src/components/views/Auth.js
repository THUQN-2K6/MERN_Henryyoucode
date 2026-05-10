
import LoginForm from '../auth/LoginForm';
import RegisterForm from '../auth/RegisterForm';

const Auth = ({authRoute}) => {

  let body 
  body = (
    <>
    learnIt
    {
   authRoute === 'login' && <LoginForm />
  }
  {authRoute === 'register' && <RegisterForm />}
  </>
  )
  return (
    <div className='landing'>
      <div className="dark-overlay">
        <div className="landing-inner">
          <h1>learnIt</h1>
          <h4>Fake it until you make it.</h4>
          {body}

        </div>
      </div>
    </div>
  )
}


export default Auth