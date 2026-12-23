# It means wrapping data and methods into a single unit.

class VWOLoginPage:
    def __init__(self,email_arg,password_arg):
        self.email =  email_arg
        self.password = password_arg

    def loginConfirm(self):
        if self.email == "xyz@gmail.com" and self.password == "xyz@123" :
            print("Login Confirm")

        else :
            print("Login failed")   


email = input("Enter Email Id :: ")
password = input("Enter Password :: ")

vwo_ref_obj = VWOLoginPage(email , password)
vwo_ref_obj.loginConfirm()