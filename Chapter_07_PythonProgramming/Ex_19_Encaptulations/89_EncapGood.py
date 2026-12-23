# It means wrapping data and methods into a single unit.

class VWOLoginPage:
    def __init__(self,email_arg,password_arg):
        self.email =  email_arg  # Public in nature
        self.__password = password_arg   # Private in nature



email = input("Enter Email Id :: ")
password = input("Enter Password :: ")

vwo_ref_obj = VWOLoginPage(email , password)
vwo_ref_obj.loginConfirm()