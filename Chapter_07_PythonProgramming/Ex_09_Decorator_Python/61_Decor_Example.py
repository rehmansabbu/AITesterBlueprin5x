
def add_security (func):

    def wrapper():
        print("Before calling the function")
        print("Wear the Helmet , Gloves , shoes , and Check the Insurance")

        func()

        print("After calling the function")
        print("Secure the driving and Ride slowly")

    return wrapper



@add_security
def drive_ola_scooter():
    print("I am driving the Ola Bike and Scooter")


drive_ola_scooter()   