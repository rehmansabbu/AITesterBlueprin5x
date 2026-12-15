
def before_After_uiTest(func):

    # Its a work like a hooks

    def wrapper():

        print("Before the Execution and calling the funtion")
        print("First launch the Browser and login the application then check all the funtionality")

        func()

        print("After the Execution and calling the funtion")
        print("Logout the Application")

    return wrapper


@before_After_uiTest
def test_ui():

    print("UI Testing for Smoke & Regression Testing ..")

test_ui()    


